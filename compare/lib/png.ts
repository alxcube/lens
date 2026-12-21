import { readFileSync, writeFileSync } from "node:fs";
import { PNG } from "pngjs";
import type { ImageDataLike } from "../../src";

/**
 * Raw RGBA image as the compare tool uses it: Lens's ImageDataLike with
 * Uint8ClampedArray data.
 */
export interface RawImage extends ImageDataLike {
  readonly data: Uint8ClampedArray;
}

/**
 * Creates transparent image.
 *
 * @param width
 * @param height
 */
export function createImage(width: number, height: number): RawImage {
  return { width, height, data: new Uint8ClampedArray(width * height * 4) };
}

/**
 * Decodes PNG file. Any PNG color type and bit depth is converted to 8-bit
 * RGBA. No gamma or color space conversion is done.
 *
 * @param path
 */
export function readPng(path: string): RawImage {
  const png = PNG.sync.read(readFileSync(path));
  return {
    width: png.width,
    height: png.height,
    data: new Uint8ClampedArray(
      png.data.buffer,
      png.data.byteOffset,
      png.data.length
    ),
  };
}

/**
 * Writes image as 8-bit RGBA PNG file.
 *
 * @param path
 * @param image
 */
export function writePng(path: string, image: ImageDataLike): void {
  const png = new PNG({ width: image.width, height: image.height });
  png.data.set(image.data);
  writeFileSync(
    path,
    PNG.sync.write(png, { colorType: 6, inputHasAlpha: true })
  );
}
