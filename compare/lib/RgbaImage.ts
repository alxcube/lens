import { readFileSync, writeFileSync } from "node:fs";
import { PNG } from "pngjs";

/**
 * Plain 8-bit, non-premultiplied RGBA raster used as the image resource in
 * compare runs. Unlike canvas, it stores straight alpha, so it adds no
 * rounding noise of its own.
 */
export class RgbaImage {
  /**
   * RgbaImage constructor.
   *
   * @param width Image width.
   * @param height Image height.
   * @param data RGBA bytes, row-major, 4 bytes per pixel.
   */
  constructor(
    readonly width: number,
    readonly height: number,
    readonly data: Uint8ClampedArray = new Uint8ClampedArray(width * height * 4)
  ) {
    if (data.length !== width * height * 4) {
      throw new RangeError(
        `RgbaImage data length ${data.length} doesn't match ${width}x${height}`
      );
    }
  }

  /**
   * Decodes PNG file. Any PNG color type and bit depth is converted to 8-bit RGBA.
   * No gamma or color space conversion is done.
   *
   * @param path
   */
  static readPng(path: string): RgbaImage {
    return RgbaImage.decodePng(readFileSync(path));
  }

  /**
   * Decodes PNG buffer.
   *
   * @param buffer
   */
  static decodePng(buffer: Buffer): RgbaImage {
    const png = PNG.sync.read(buffer);
    return new RgbaImage(
      png.width,
      png.height,
      new Uint8ClampedArray(
        png.data.buffer,
        png.data.byteOffset,
        png.data.length
      )
    );
  }

  /**
   * Encodes image as 8-bit RGBA PNG.
   */
  encodePng(): Buffer {
    const png = new PNG({ width: this.width, height: this.height });
    Buffer.from(this.data.buffer, this.data.byteOffset, this.data.length).copy(
      png.data
    );
    return PNG.sync.write(png, { colorType: 6, inputHasAlpha: true });
  }

  /**
   * Writes image as 8-bit RGBA PNG file.
   *
   * @param path
   */
  writePng(path: string): void {
    writeFileSync(path, this.encodePng());
  }
}
