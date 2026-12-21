import { describe, expect, it } from "vitest";
import {
  Distortion,
  distort,
  type ImageDataLike,
  VirtualPixelMethod,
} from "../../src";

/**
 * 4x4 image where every row has its own color: row j is (60 * j, 0, 0, 255).
 */
function createRowsImage(): ImageDataLike {
  const width = 4;
  const height = 4;
  const data = new Uint8ClampedArray(width * height * 4);
  for (let j = 0; j < height; j++) {
    for (let i = 0; i < width; i++) {
      const offset = (j * width + i) * 4;
      data[offset] = 60 * j;
      data[offset + 3] = 255;
    }
  }
  return { width, height, data };
}

/**
 * Returns [red, alpha] of every pixel, row by row.
 */
function readRows(image: ImageDataLike): number[][][] {
  const rows: number[][][] = [];
  for (let j = 0; j < image.height; j++) {
    const row: number[][] = [];
    for (let i = 0; i < image.width; i++) {
      const offset = (j * image.width + i) * 4;
      row.push([image.data[offset], image.data[offset + 3]]);
    }
    rows.push(row);
  }
  return rows;
}

describe("fractional output viewport origin", () => {
  const identity: [number] = [0]; // SRT with angle 0.

  it("should write every pixel of its own row with a fractional viewport x", async () => {
    const result = await distort(
      createRowsImage(),
      Distortion.SCALE_ROTATE_TRANSLATE,
      identity,
      {
        viewport: { x: 0.5, y: 0, width: 4, height: 4 },
        virtualPixelMethod: VirtualPixelMethod.EDGE,
        preferredResampler: "point",
      }
    );
    const image = result.image.getResource();
    expect(image.width).toBe(4);
    for (const [j, row] of readRows(image).entries()) {
      for (const pixel of row) {
        expect(pixel).toEqual([60 * j, 255]);
      }
    }
  });

  it("should write every pixel with output scaling that makes the origin fractional", async () => {
    // Viewport x 1 scaled by 1.5 starts at 1.5.
    const result = await distort(
      createRowsImage(),
      Distortion.SCALE_ROTATE_TRANSLATE,
      identity,
      {
        viewport: { x: 1, y: 0, width: 4, height: 4 },
        virtualPixelMethod: VirtualPixelMethod.EDGE,
        preferredResampler: "point",
        outputScaling: 1.5,
      }
    );
    const image = result.image.getResource();
    // Supersampling blends neighbouring rows, but each row stays uniform and
    // opaque: no pixel is taken from another row or left unwritten.
    for (const row of readRows(image)) {
      for (const pixel of row) {
        expect(pixel).toEqual([row[0][0], 255]);
      }
    }
  });
});
