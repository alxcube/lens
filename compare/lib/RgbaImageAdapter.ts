import {
  AbstractImageAdapter,
  type Color,
  type ImageAdapter,
  type ImageAdapterFactory,
} from "../../src";
import { RgbaImage } from "./RgbaImage";

/**
 * Test-only ImageAdapter over a raw RGBA buffer (see RgbaImage).
 *
 * Pixel writes go through Uint8ClampedArray, so values are clamped and rounded
 * exactly like the built-in Canvas adapter does, but without canvas's
 * premultiplied alpha round trip.
 */
export class RgbaImageAdapter
  extends AbstractImageAdapter<RgbaImage>
  implements ImageAdapter<RgbaImage>
{
  /**
   * Underlying pixel data (same array as image.data).
   */
  private readonly data: Uint8ClampedArray;

  /**
   * RgbaImageAdapter constructor.
   *
   * @param image
   */
  constructor(private readonly image: RgbaImage) {
    super(image.width, image.height);
    this.data = image.data;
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
    data[offset] = color[0];
    data[offset + 1] = color[1];
    data[offset + 2] = color[2];
    data[offset + 3] = color[3];
  }

  /**
   * Alpha-weighted mean of all pixels (what a 1x1 box resize gives in ImageMagick).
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
    const count = data.length / 4;
    if (a === 0) {
      return [0, 0, 0, 0];
    }
    return [r / a, g / a, b / a, a / count];
  }

  /**
   * Area-averaging (box) resize, alpha-weighted. For integer down-scaling this
   * is the same as ImageMagick's `-scale`, which the compare cases use on the
   * ImageMagick side of supersampling cases.
   *
   * @param width
   * @param height
   */
  protected resize(width: number, height: number): RgbaImageAdapter {
    const src = this.data;
    const srcWidth = this.width;
    const srcHeight = this.height;
    const dst = new RgbaImage(width, height);
    const xRatio = srcWidth / width;
    const yRatio = srcHeight / height;

    for (let y = 0; y < height; y++) {
      const sy0 = y * yRatio;
      const sy1 = sy0 + yRatio;
      for (let x = 0; x < width; x++) {
        const sx0 = x * xRatio;
        const sx1 = sx0 + xRatio;
        let r = 0;
        let g = 0;
        let b = 0;
        let a = 0;
        let area = 0;
        for (let sy = Math.floor(sy0); sy < Math.min(sy1, srcHeight); sy++) {
          const wy = Math.min(sy + 1, sy1) - Math.max(sy, sy0);
          for (let sx = Math.floor(sx0); sx < Math.min(sx1, srcWidth); sx++) {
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
        const offset = (y * width + x) * 4;
        if (a > 0) {
          dst.data[offset] = r / a;
          dst.data[offset + 1] = g / a;
          dst.data[offset + 2] = b / a;
          dst.data[offset + 3] = a / area;
        }
      }
    }
    return new RgbaImageAdapter(dst);
  }

  /**
   * @inheritDoc
   */
  getResource(): RgbaImage {
    return this.image;
  }

  /**
   * @inheritDoc
   */
  protected prepareBlank(width: number, height: number): RgbaImageAdapter {
    return new RgbaImageAdapter(new RgbaImage(width, height));
  }

  /**
   * Pixels are written straight into the resource, nothing to sync.
   */
  commit(): void {}
}

/**
 * Factory for RgbaImageAdapter.
 */
export class RgbaImageAdapterFactory implements ImageAdapterFactory<RgbaImage> {
  /**
   * @inheritDoc
   */
  match(resource: unknown): boolean {
    return resource instanceof RgbaImage;
  }

  /**
   * @inheritDoc
   */
  create(resource: RgbaImage): ImageAdapter<RgbaImage> {
    return new RgbaImageAdapter(resource);
  }
}
