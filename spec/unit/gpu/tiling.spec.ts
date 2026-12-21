import { describe, expect, it } from "vitest";
import { ImageDataAdapter, VirtualPixelMethod, Viewport } from "../../../src";
import {
  copyRegion,
  MAX_TILE_ROWS,
  outputGeometry,
  planTiles,
  sourceRegion,
  splitTile,
} from "../../../src/gpu/internal";

/**
 * Target of given viewport, as DistortionController creates it.
 *
 * @param x1
 * @param y1
 * @param x2
 * @param y2
 */
function target(x1: number, y1: number, x2: number, y2: number) {
  return ImageDataAdapter.createBlank(1, 1).getBlank(
    new Viewport(x1, y1, x2, y2)
  );
}

describe("outputGeometry() function", () => {
  it("should start the loop at the origin of an integer viewport, with no shift", () => {
    expect(outputGeometry(target(-3, 4, 12, 9))).toEqual({
      origin: [-3, 4],
      width: 16,
      height: 6,
      loopShift: 0,
    });
  });

  it("should shift by one pixel for a fractional x origin and one row for a fractional y origin", () => {
    expect(outputGeometry(target(0.5, 2, 10.5, 7))).toMatchObject({
      origin: [0, 2],
      loopShift: 1,
    });
    expect(outputGeometry(target(1, -2.25, 11, 2.75))).toMatchObject({
      origin: [1, -3],
      loopShift: 11,
    });
    expect(outputGeometry(target(0.5, 0.5, 10.5, 5.5))).toMatchObject({
      loopShift: 12,
    });
  });

  it("should match the CPU loop's writes (ReversePixelMappingProcessor with VirtualViewportProxy)", () => {
    // Simulate the CPU loop: x from floor(x1) to floor(x2), written at
    // row-major index floor(y - y1) * width + floor(x - x1).
    for (const [x1, y1] of [
      [0.5, 0],
      [0, 0.75],
      [-2.5, 3.25],
    ]) {
      const width = 7;
      const height = 4;
      const geometry = outputGeometry(
        target(x1, y1, x1 + width - 1, y1 + height - 1)
      );
      if (typeof geometry === "string") {
        throw new Error(geometry);
      }
      const written = new Map<number, number>();
      let k = 0;
      for (let y = Math.floor(y1); y <= Math.floor(y1 + height - 1); y++) {
        for (let x = Math.floor(x1); x <= Math.floor(x1 + width - 1); x++) {
          const index = Math.floor(y - y1) * width + Math.floor(x - x1);
          if (index >= 0 && index < width * height) {
            written.set(index, k);
          }
          k++;
        }
      }
      for (let index = 0; index < width * height; index++) {
        const position = index + geometry.loopShift;
        expect(written.get(index)).toBe(
          position < width * height ? position : undefined
        );
      }
    }
  });

  it("should return \"unsupported-option\" when the loop doesn't have the target's size", () => {
    const image = ImageDataAdapter.createBlank(10, 10);
    image.setViewport(new Viewport(0, 0, 10.5, 9));
    expect(outputGeometry(image)).toBe("unsupported-option");
  });
});

describe("planTiles() function", () => {
  it("should give one tile when the output fits", () => {
    expect(planTiles(100, 50, 100 * 50 * 4, 1e6)).toEqual([
      { x: 0, y: 0, width: 100, height: 50 },
    ]);
  });

  it("should split into full-width strips of at most maxBytes", () => {
    const tiles = planTiles(100, 50, 100 * 4 * 12, 1e6);
    expect(tiles).toHaveLength(5);
    expect(tiles.every((t) => t.width === 100 && t.height <= 12)).toBe(true);
    expect(tiles.reduce((sum, t) => sum + t.height, 0)).toBe(50);
  });

  it("should split rows into columns when a row exceeds maxBytes or the dispatch width", () => {
    const tiles = planTiles(100, 3, 160, 1e6);
    expect(tiles.every((t) => t.width * t.height * 4 <= 160)).toBe(true);
    expect(tiles.reduce((sum, t) => sum + t.width * t.height, 0)).toBe(300);
    const narrow = planTiles(100, 3, 1e6, 32);
    expect(narrow.every((t) => t.width <= 32)).toBe(true);
    expect(narrow.reduce((sum, t) => sum + t.width * t.height, 0)).toBe(300);
  });

  it("should cap the tile height at MAX_TILE_ROWS", () => {
    const tiles = planTiles(1, MAX_TILE_ROWS * 2 + 1, 1e9, 1e6);
    expect(tiles.map((t) => t.height)).toEqual([
      MAX_TILE_ROWS,
      MAX_TILE_ROWS,
      1,
    ]);
  });
});

describe("splitTile() function", () => {
  it("should halve the longer side", () => {
    expect(splitTile({ x: 2, y: 3, width: 9, height: 4 })).toEqual([
      { x: 2, y: 3, width: 5, height: 4 },
      { x: 7, y: 3, width: 4, height: 4 },
    ]);
    expect(splitTile({ x: 0, y: 0, width: 1, height: 3 })).toEqual([
      { x: 0, y: 0, width: 1, height: 2 },
      { x: 0, y: 2, width: 1, height: 1 },
    ]);
  });

  it("should not split a single pixel", () => {
    expect(splitTile({ x: 0, y: 0, width: 1, height: 1 })).toBeUndefined();
  });
});

describe("sourceRegion() function", () => {
  const region = (box: number[], method: VirtualPixelMethod) =>
    sourceRegion(box, 100, 80, method);

  it("should be the box when it is inside the source", () => {
    expect(region([10, 20, 30, 40], VirtualPixelMethod.TILE)).toEqual({
      x: 10,
      y: 20,
      width: 21,
      height: 21,
    });
  });

  it("should clamp to the source for Edge and constant virtual pixels", () => {
    for (const method of [
      VirtualPixelMethod.EDGE,
      VirtualPixelMethod.TRANSPARENT,
      VirtualPixelMethod.BACKGROUND,
      VirtualPixelMethod.GRAY,
    ]) {
      expect(region([-50, 70, 10, 200], method)).toEqual({
        x: 0,
        y: 70,
        width: 11,
        height: 10,
      });
    }
    // Entirely outside: the nearest edge pixel.
    expect(region([-50, -40, -10, -5], VirtualPixelMethod.EDGE)).toEqual({
      x: 0,
      y: 0,
      width: 1,
      height: 1,
    });
  });

  it("should take the whole axis where a tiled method wraps", () => {
    expect(region([-5, 10, 20, 30], VirtualPixelMethod.TILE)).toEqual({
      x: 0,
      y: 10,
      width: 100,
      height: 21,
    });
    expect(
      region([-5, -10, 20, 30], VirtualPixelMethod.HORIZONTAL_TILE)
    ).toEqual({ x: 0, y: 0, width: 100, height: 31 });
    expect(region([-5, -10, 20, 30], VirtualPixelMethod.VERTICAL_TILE)).toEqual(
      { x: 0, y: 0, width: 21, height: 80 }
    );
    expect(region([5, -10, 20, 30], VirtualPixelMethod.MIRROR)).toEqual({
      x: 5,
      y: 0,
      width: 16,
      height: 80,
    });
  });

  it("should take the whole source for Random virtual pixels read outside", () => {
    expect(region([5, 10, 20, 30], VirtualPixelMethod.RANDOM)).toEqual({
      x: 5,
      y: 10,
      width: 16,
      height: 21,
    });
    expect(region([5, 10, 20, 90], VirtualPixelMethod.RANDOM)).toEqual({
      x: 0,
      y: 0,
      width: 100,
      height: 80,
    });
  });

  it("should be undefined for an empty box", () => {
    expect(region([1, 1, -1, -1], VirtualPixelMethod.EDGE)).toBeUndefined();
  });
});

describe("copyRegion() function", () => {
  it("should copy the region's rows", () => {
    const rgba = new Uint8Array(4 * 3 * 4).map((_, i) => i);
    expect(
      Array.from(copyRegion(rgba, 4, { x: 1, y: 1, width: 2, height: 2 }))
    ).toEqual([20, 21, 22, 23, 24, 25, 26, 27, 36, 37, 38, 39, 40, 41, 42, 43]);
  });
});
