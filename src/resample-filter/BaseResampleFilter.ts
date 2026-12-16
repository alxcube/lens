import { MAXIMUM_VALUE } from "../constants";
import type { ResampleFilter } from "./ResampleFilter";
import type { WeightingFunction } from "../weighting-function";

/**
 * ImageMagick's MagickEpsilon, the smallest blur AcquireResizeFilter() allows.
 */
const MAGICK_EPSILON = 1e-12;

/**
 * Base ResampleFilter interface implementation.
 *
 * @see https://www.imagemagick.org/Usage/filter/#filter Resampling Filters at ImageMagick docs
 * @see https://www2.eecs.berkeley.edu/Pubs/TechRpts/1989/CSD-89-516.pdf Fundamentals of Texture Mapping and
 * Image Warping by Paul S. Heckbert, page 41, section 3.4, 3.5
 * @see https://imagemagick.org/api/MagickCore/resize_8c_source.html#l00757 AquireResizeFilter at ImageMagick source
 */
export class BaseResampleFilter implements ResampleFilter {
  /**
   * X-scale (blur-sharpen), clamped like IM's AcquireResizeFilter() does.
   */
  private readonly blur: number;

  /**
   * 1 / blur, as IM multiplies by MagickSafeReciprocal(blur).
   */
  private readonly blurReciprocal: number;

  /**
   * Window support, usually equal to support (expert only).
   */
  private readonly windowSupport: number;

  /**
   * BaseResampleFilter constructor.
   *
   * @param filterFunction Filtering function.
   * @param windowingFunction Windowing function.
   * @param support Filter region of support - the filter support limit.
   * @param scale Window scale: the window is evaluated at `x * scale`. As IM's
   * `ResizeFilter.scale`, this is the window function's first zero crossing
   * divided by the window support.
   * @param [blur=1] X-scale (blur-sharpen). As in ImageMagick, values below
   * `1e-12` (MagickEpsilon), including zero, negative values and NaN, are raised
   * to `1e-12`.
   * @param [windowSupport=null] Window support, usually equal to support (expert only).
   */
  constructor(
    private readonly filterFunction: WeightingFunction,
    private readonly windowingFunction: WeightingFunction,
    private readonly support: number,
    private readonly scale: number,
    blur = 1,
    windowSupport?: number
  ) {
    // IM resize.c, AcquireResizeFilter(): the negated test also rejects NaN.
    this.blur = !(blur >= MAGICK_EPSILON)
      ? MAGICK_EPSILON
      : Math.min(blur, MAXIMUM_VALUE);
    this.blurReciprocal = 1 / this.blur;
    this.windowSupport =
      windowSupport !== undefined ? windowSupport : this.support;
  }

  /**
   * @inheritDoc
   */
  getWorkingSupport(): number {
    return this.support * this.blur;
  }

  /**
   * @inheritDoc
   *
   * Follows IM GetResizeFilterWeight(): the window is evaluated at every `x`,
   * including the centre (some windows, e.g. Jinc, aren't 1 at 0), and is
   * skipped only when the window support is below MagickEpsilon.
   */
  getWeight(x: number): number {
    const xBlur = Math.abs(x) * this.blurReciprocal;
    const scale =
      this.windowSupport < MAGICK_EPSILON ? 1 : this.window(xBlur * this.scale);
    return scale * this.filter(xBlur);
  }

  /**
   * @param x
   */
  private filter(x: number): number {
    return this.filterFunction(x, this.support, this.windowSupport);
  }

  /**
   *
   * @param x
   */
  private window(x: number): number {
    return this.windowingFunction(x, this.support, this.windowSupport);
  }
}
