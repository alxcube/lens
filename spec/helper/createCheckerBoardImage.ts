import { makeCanvas } from "../../src";

/**
 * Creates HTMLCanvasElement with checkerboard image.
 *
 * @param offscreen
 * @param cellsPerDimension
 * @param cellSide
 * @param color1
 * @param color2
 */
export function createCheckerBoardImage(
  offscreen?: false,
  cellsPerDimension?: number,
  cellSide?: number,
  color1?: string,
  color2?: string
): HTMLCanvasElement;

/**
 * Creates OffscreenCanvas with checkerboard image.
 *
 * @param offscreen
 * @param cellsPerDimension
 * @param cellSide
 * @param color1
 * @param color2
 */
export function createCheckerBoardImage(
  offscreen: true,
  cellsPerDimension?: number,
  cellSide?: number,
  color1?: string,
  color2?: string
): OffscreenCanvas;

/**
 * createCheckerBoardImage() implementation.
 *
 * @param offscreen
 * @param cellsPerDimension
 * @param cellSide
 * @param color1
 * @param color2
 */
export function createCheckerBoardImage(
  offscreen = false,
  cellsPerDimension = 8,
  cellSide = 10,
  color1 = "#000000",
  color2 = "#ffffff"
): HTMLCanvasElement | OffscreenCanvas {
  const canvas = makeCanvas(
    cellSide * cellsPerDimension,
    cellSide * cellsPerDimension,
    !offscreen
  );
  const context = canvas.getContext("2d") as OffscreenCanvasRenderingContext2D;
  if (!context) {
    throw new Error("No context");
  }
  let currentColor = color1;
  for (let y = 0; y < cellsPerDimension; y++) {
    for (let x = 0; x < cellsPerDimension; x++) {
      context.fillStyle = currentColor;
      context.fillRect(x * cellSide, y * cellSide, cellSide, cellSide);
      currentColor = currentColor === color1 ? color2 : color1;
    }
    if (cellsPerDimension % 2 === 0) {
      currentColor = currentColor === color1 ? color2 : color1;
    }
  }
  return canvas;
}
