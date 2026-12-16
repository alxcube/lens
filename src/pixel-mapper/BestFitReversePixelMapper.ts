import type { Viewport, ViewportLiteral } from "../pixel-accessor";
import type { ReversePixelMapper } from "./ReversePixelMapper";
import { isReversePixelMapper } from "./ReversePixelMapper";

export interface BestFitReversePixelMapper extends ReversePixelMapper {
  /**
   * Flags that distortion forces best fit for its performing.
   */
  readonly forceBestFit?: boolean;

  /**
   * When true, the source image offset is never subtracted from the mapped
   * source coordinates, even in a best-fit distortion. ImageMagick's Arc:
   * DistortImage() maps "virtual canvas location back to real image
   * coordinate" only `if ( bestfit && method != ArcDistortion )`.
   */
  readonly skipSourceOffsetCorrection?: boolean;

  /**
   * Returns calculated best-fit viewport for given source image viewport.
   *
   * @param viewport Source image viewport.
   */
  getBestFitViewport(viewport: Viewport): Viewport;
}

/**
 * Checks if passed object implements BestFitReversePixelMapper interface.
 *
 * @param obj
 */
export function isBestFitReversePixelMapper(
  obj: unknown
): obj is BestFitReversePixelMapper {
  type C = Partial<BestFitReversePixelMapper>;
  return (
    isReversePixelMapper(obj) &&
    typeof (obj as C).getBestFitViewport === "function"
  );
}

/**
 * Tells whether a distortion with this mapper and `viewport` option is a
 * best-fit distortion in ImageMagick's sense: `+distort` (`viewport` is
 * `true` or `"bestFit"`) with a mapper that supports best fit, or a mapper
 * that forces it (Arc). A user-provided viewport literal is IM's
 * `-define distort:viewport` with plain `-distort`, so it isn't best fit
 * unless the mapper forces it.
 *
 * Only in a best-fit distortion is the source image offset
 * (`imageViewportOffset`, IM's page offset) subtracted from the mapped source
 * coordinates, as in ImageMagick's DistortImage(), and not even then for Arc
 * (see {@link isSourceOffsetCorrected}). Otherwise the offset only affects
 * the coefficients that depend on it (e.g. the default centre), and the
 * source is looked up at the mapped coordinates as they are.
 *
 * @param reversePixelMapper
 * @param viewport The `viewport` distortion option.
 */
export function isBestFitInEffect(
  reversePixelMapper: ReversePixelMapper,
  viewport: "bestFit" | boolean | ViewportLiteral | undefined
): boolean {
  if (!isBestFitReversePixelMapper(reversePixelMapper)) {
    return false;
  }
  if (reversePixelMapper.forceBestFit) {
    return true;
  }
  return viewport === true || viewport === "bestFit";
}

/**
 * Tells whether the source image offset (`imageViewportOffset`, IM's page
 * offset) is subtracted from the mapped source coordinates: in a best-fit
 * distortion (see {@link isBestFitInEffect}), except for mappers with
 * `skipSourceOffsetCorrection` (Arc), as in ImageMagick's DistortImage().
 *
 * @param reversePixelMapper
 * @param viewport The `viewport` distortion option.
 */
export function isSourceOffsetCorrected(
  reversePixelMapper: ReversePixelMapper,
  viewport: "bestFit" | boolean | ViewportLiteral | undefined
): boolean {
  return (
    isBestFitInEffect(reversePixelMapper, viewport) &&
    !(reversePixelMapper as BestFitReversePixelMapper)
      .skipSourceOffsetCorrection
  );
}
