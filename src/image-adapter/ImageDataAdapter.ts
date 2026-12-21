import { AbstractImageAdapter } from "./AbstractImageAdapter";
import type { ImageAdapter } from "./ImageAdapter";
import type { BulkRgbaAccessor } from "./BulkRgbaAccessor";
import type { Color } from "../types";

/**
 * Raw image data: straight (non-premultiplied) 8-bit RGBA, 4 bytes per pixel,
 * row by row. Browser `ImageData`, `sharp(...).ensureAlpha().raw()` output,
 * pngjs `PNG` objects and Jimp `bitmap` all have this shape.
 */
export interface ImageDataLike {
  /**
   * Image width in pixels.
   */
  readonly width: number;

  /**
   * Image height in pixels.
   */
  readonly height: number;

  /**
   * RGBA bytes, `width * height * 4` long.
   */
  readonly data: Uint8ClampedArray | Uint8Array;
}

/**
 * Checks if passed object is ImageDataLike: positive integer width and height,
 * and `data` is Uint8ClampedArray or Uint8Array (Node.js Buffer included) of
 * exactly `width * height * 4` bytes.
 *
 * @param obj
 */
export function isImageDataLike(obj: unknown): obj is ImageDataLike {
  if (typeof obj !== "object" || obj === null) {
    return false;
  }
  const { width, height, data } = obj as Partial<ImageDataLike>;
  return (
    Number.isInteger(width) &&
    Number.isInteger(height) &&
    (width as number) > 0 &&
    (height as number) > 0 &&
    (data instanceof Uint8ClampedArray || data instanceof Uint8Array) &&
    data.length === (width as number) * (height as number) * 4
  );
}

/**
 * Returns true if browser ImageData class exists and given object is its instance.
 *
 * @param obj
 */
function isBrowserImageData(obj: unknown): obj is ImageData {
  return typeof ImageData !== "undefined" && obj instanceof ImageData;
}

/**
 * Creates blank (transparent) image data of the same kind as given one:
 * `ImageData` for `ImageData`, otherwise plain object with the same typed array
 * type (Uint8ClampedArray or Uint8Array). Fractional sizes are rounded (min 1).
 *
 * @param like
 * @param width
 * @param height
 */
function createBlankImageData(
  like: ImageDataLike,
  width: number,
  height: number
): ImageDataLike {
  // Viewport sizes may be fractional after scaling.
  width = Math.max(1, Math.round(width));
  height = Math.max(1, Math.round(height));
  if (isBrowserImageData(like)) {
    return new ImageData(width, height);
  }
  const length = width * height * 4;
  return {
    width,
    height,
    data:
      like.data instanceof Uint8ClampedArray
        ? new Uint8ClampedArray(length)
        : new Uint8Array(length),
  };
}

/**
 * ImageAdapter implementation for raw RGBA image data (see ImageDataLike).
 * Has no dependencies and works anywhere: Node.js, browsers, Web Workers.
 *
 * Pixels are read and written directly in the resource's `data` array, with no
 * premultiplied alpha round trip (unlike canvas). Written values are clamped to
 * 0..255 and rounded like Uint8ClampedArray does, whatever the array type.
 *
 * Images created by the adapter (distortion results) are `ImageData` when the
 * source is `ImageData`, otherwise plain `{ width, height, data }` objects with
 * the same typed array type as the source (Uint8Array for Node.js Buffer).
 */
export class ImageDataAdapter
  extends AbstractImageAdapter<ImageDataLike>
  implements ImageAdapter<ImageDataLike>, BulkRgbaAccessor
{
  /**
   * Image data resource.
   */
  protected readonly imageData: ImageDataLike;

  /**
   * Image data bytes, stored for faster access.
   */
  protected readonly data: Uint8ClampedArray | Uint8Array;

  /**
   * True if data array is Uint8ClampedArray (clamps and rounds on write).
   */
  private readonly clamped: boolean;

  /**
   * One-element buffer used to clamp and round values for Uint8Array data.
   */
  private readonly byte = new Uint8ClampedArray(1);

  /**
   * ImageDataAdapter constructor.
   *
   * @param imageData Image data resource.
   * @throws TypeError if imageData is not ImageDataLike.
   */
  constructor(imageData: ImageDataLike) {
    if (!isImageDataLike(imageData)) {
      throw new TypeError(
        "ImageDataAdapter expects { width, height, data } with width * height * 4 bytes of RGBA data"
      );
    }
    super(imageData.width, imageData.height);
    this.imageData = imageData;
    this.data = imageData.data;
    this.clamped = imageData.data instanceof Uint8ClampedArray;
  }

  /**
   * Creates adapter with blank (transparent) image of given size. Resource is
   * plain object with Uint8ClampedArray data.
   *
   * @param width
   * @param height
   */
  static createBlank(width: number, height: number): ImageDataAdapter {
    return new ImageDataAdapter({
      width,
      height,
      data: new Uint8ClampedArray(width * height * 4),
    });
  }

  /**
   * @inheritDoc
   */
  getPixelColor(x: number, y: number): Color {
    const offset = (y * this.width + x) * 4;
    const data = this.data;
    return [data[offset], data[offset + 1], data[offset + 2], data[offset + 3]];
  }

  /**
   * @inheritDoc
   */
  setPixelColor(x: number, y: number, color: Color): void {
    const offset = (y * this.width + x) * 4;
    const data = this.data;
    if (this.clamped) {
      data[offset] = color[0];
      data[offset + 1] = color[1];
      data[offset + 2] = color[2];
      data[offset + 3] = color[3];
    } else {
      const byte = this.byte;
      for (let i = 0; i < 4; i++) {
        byte[0] = color[i];
        data[offset + i] = byte[0];
      }
    }
  }

  /**
   * Returns the resource's own `data` array (no copy).
   */
  readRgba(): Uint8Array | Uint8ClampedArray {
    return this.data;
  }

  /**
   * Copies given RGBA bytes into the resource's `data` array.
   *
   * @param rgba
   * @throws RangeError if `rgba` is not `width * height * 4` bytes long.
   */
  writeRgba(rgba: Uint8Array | Uint8ClampedArray): void {
    if (rgba.length !== this.data.length) {
      throw new RangeError(
        `Expected ${this.data.length} bytes of RGBA data, got ${rgba.length}`
      );
    }
    this.data.set(rgba);
  }

  /**
   * Returns alpha-weighted mean color of all pixels (the same as box resize to
   * 1x1 pixel). Fully transparent image gives transparent black.
   */
  getAverageColor(): Color {
    const data = this.data;
    let r = 0;
    let g = 0;
    let b = 0;
    let a = 0;
    for (let i = 0; i < data.length; i += 4) {
      const alpha = data[i + 3];
      r += data[i] * alpha;
      g += data[i + 1] * alpha;
      b += data[i + 2] * alpha;
      a += alpha;
    }
    if (a === 0) {
      return [0, 0, 0, 0];
    }
    return [r / a, g / a, b / a, a / (data.length / 4)];
  }

  /**
   * Area-averaging (box) resize, alpha-weighted. Each output pixel averages the
   * source area it covers, weighted by overlap. For integer down-scaling (the
   * supersampling case) it averages whole N x N blocks, like ImageMagick
   * `-scale`.
   *
   * @param width New width.
   * @param height New height.
   */
  protected resize(width: number, height: number): ImageDataAdapter {
    const src = this.data;
    const srcWidth = this.width;
    const srcHeight = this.height;
    const resized = new ImageDataAdapter(
      createBlankImageData(this.imageData, width, height)
    );
    width = resized.width;
    height = resized.height;
    const xRatio = srcWidth / width;
    const yRatio = srcHeight / height;
    const color: [number, number, number, number] = [0, 0, 0, 0];

    for (let y = 0; y < height; y++) {
      const sy0 = y * yRatio;
      const sy1 = Math.min(sy0 + yRatio, srcHeight);
      for (let x = 0; x < width; x++) {
        const sx0 = x * xRatio;
        const sx1 = Math.min(sx0 + xRatio, srcWidth);
        let r = 0;
        let g = 0;
        let b = 0;
        let a = 0;
        let area = 0;
        for (let sy = Math.floor(sy0); sy < sy1; sy++) {
          const wy = Math.min(sy + 1, sy1) - Math.max(sy, sy0);
          for (let sx = Math.floor(sx0); sx < sx1; sx++) {
            const w = wy * (Math.min(sx + 1, sx1) - Math.max(sx, sx0));
            const offset = (sy * srcWidth + sx) * 4;
            const alpha = src[offset + 3] * w;
            r += src[offset] * alpha;
            g += src[offset + 1] * alpha;
            b += src[offset + 2] * alpha;
            a += alpha;
            area += w;
          }
        }
        if (a > 0) {
          color[0] = r / a;
          color[1] = g / a;
          color[2] = b / a;
          color[3] = a / area;
          resized.setPixelColor(x, y, color);
        }
      }
    }
    return resized;
  }

  /**
   * @inheritDoc
   */
  getResource(): ImageDataLike {
    return this.imageData;
  }

  /**
   * @inheritDoc
   */
  protected prepareBlank(width: number, height: number): ImageDataAdapter {
    return new ImageDataAdapter(
      createBlankImageData(this.imageData, width, height)
    );
  }

  /**
   * Pixels are written straight into the resource, nothing to synchronize.
   */
  commit(): void {}
}
