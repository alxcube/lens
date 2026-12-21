/**
 * Optional image adapter capability: reading and writing the whole image as
 * straight (non-premultiplied) 8-bit RGBA bytes, row by row, 4 bytes per
 * pixel, `width * height * 4` bytes in all.
 *
 * Backends that move whole images at once (the GPU backend uploads the source
 * and writes back the result) use it instead of per-pixel
 * `getPixelColor` / `setPixelColor` calls. Adapters without it still work:
 * they are read and written through the pixel accessor methods.
 */
export interface BulkRgbaAccessor {
  /**
   * Image width in pixels.
   */
  readonly width: number;

  /**
   * Image height in pixels.
   */
  readonly height: number;

  /**
   * Returns the image pixels as straight RGBA bytes. The array may be the
   * adapter's own storage: read it, don't modify or keep it.
   */
  readRgba(): Uint8Array | Uint8ClampedArray;

  /**
   * Replaces all image pixels with given straight RGBA bytes
   * (`width * height * 4` of them). `commit()` is still called afterwards.
   *
   * @param rgba
   */
  writeRgba(rgba: Uint8Array | Uint8ClampedArray): void;
}

/**
 * Checks if passed object implements BulkRgbaAccessor.
 *
 * @param obj
 */
export function isBulkRgbaAccessor(obj: unknown): obj is BulkRgbaAccessor {
  return (
    typeof obj === "object" &&
    obj !== null &&
    typeof (obj as Partial<BulkRgbaAccessor>).readRgba === "function" &&
    typeof (obj as Partial<BulkRgbaAccessor>).writeRgba === "function"
  );
}
