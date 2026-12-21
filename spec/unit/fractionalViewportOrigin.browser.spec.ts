import { describe, expect, it } from "vitest";
import { Distortion, distort, VirtualPixelMethod } from "../../src";

/**
 * 4x4 image where every row has its own color: row j is (60 * j, 0, 0, 255).
 */
function createRowsImage(): OffscreenCanvas {
  const canvas = new OffscreenCanvas(4, 4);
  const ctx = canvas.getContext("2d") as OffscreenCanvasRenderingContext2D;
  for (let j = 0; j < 4; j++) {
    ctx.fillStyle = `rgb(${60 * j}, 0, 0)`;
    ctx.fillRect(0, j, 4, 1);
  }
  return canvas;
}

/**
 * Returns [red, alpha] of every pixel, row by row.
 */
function readRows(canvas: OffscreenCanvas): number[][][] {
  const ctx = canvas.getContext("2d") as OffscreenCanvasRenderingContext2D;
  const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const rows: number[][][] = [];
  for (let j = 0; j < canvas.height; j++) {
    const row: number[][] = [];
    for (let i = 0; i < canvas.width; i++) {
      const offset = (j * canvas.width + i) * 4;
      row.push([data[offset], data[offset + 3]]);
    }
    rows.push(row);
  }
  return rows;
}

describe("fractional output viewport origin", () => {
  const identity: [number, number, number, number, number, number] = [
    1, 0, 0, 1, 0, 0,
  ];

  it("should write every pixel of its own row with a fractional viewport x", async () => {
    const result = await distort(
      createRowsImage(),
      Distortion.AFFINE_PROJECTION,
      identity,
      {
        viewport: { x: 0.5, y: 0, width: 4, height: 4 },
        virtualPixelMethod: VirtualPixelMethod.EDGE,
        preferredResampler: "point",
      }
    );
    const image = result.image.getResource();
    expect(image.width).toBe(4);
    // Rows stay uniform and opaque: no pixel is taken from another row or left
    // unwritten. (2.0 interpolation blends neighbouring rows here.)
    for (const row of readRows(image)) {
      for (const pixel of row) {
        expect(pixel).toEqual([row[0][0], 255]);
      }
    }
  });

  it("should write every pixel with output scaling that makes the origin fractional", async () => {
    // Viewport x 1 scaled by 1.5 starts at 1.5.
    const result = await distort(
      createRowsImage(),
      Distortion.AFFINE_PROJECTION,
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
