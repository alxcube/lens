export function makeCanvas(width: number, height: number): OffscreenCanvas;
export function makeCanvas(
  width: number,
  height: number,
  onscreen: false
): OffscreenCanvas;
export function makeCanvas(
  width: number,
  height: number,
  onscreen: true
): HTMLCanvasElement;
export function makeCanvas(
  width: number,
  height: number,
  onscreen: boolean
): OffscreenCanvas | HTMLCanvasElement;

export function makeCanvas(
  width: number,
  height: number,
  forceOnscreen = false
): HTMLCanvasElement | OffscreenCanvas {
  if (!isOffscreenCanvasSupported() || forceOnscreen) {
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    return canvas;
  }

  return new OffscreenCanvas(width, height);
}

/**
 * Checks for OffscreenCanvas support.
 * @public
 */
export function isOffscreenCanvasSupported(): boolean {
  return typeof OffscreenCanvas !== "undefined";
}
