import type { ReversePixelMapper } from "./ReversePixelMapper";
import { Viewport } from "../image/Viewport";

/**
 * Distortion factory function. Accepts array of distortion arguments and {@link Viewport} as its arguments
 * and should return {@link ReversePixelMapper}.
 *
 * @category Reverse Pixel Mapper
 * @public
 */
export type DistortionFactory = (
  args: number[],
  viewport?: Viewport
) => ReversePixelMapper;
