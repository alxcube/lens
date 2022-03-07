import { Arc } from "./Arc";
import { Viewport } from "../../image";
/**
 * Creates arc distortion class from arguments.
 *
 * Arguments:  **[angle, rotation, outer_radius, inner_radius]**
 * All but first argument are optional.
 *
 * By default, if the radii arguments are nor provided the image radius
 * is calculated so the horizontal center-line is fits the given arc
 * without scaling.
 *
 * The output image size is ALWAYS adjusted to contain the whole image,
 * and an offset is given to position image relative to the 0,0 point of
 * the origin, allowing users to use relative positioning onto larger
 * background.
 *
 * The arguments are converted to distortion coefficients.
 *
 * @param viewport Source image viewport.
 * @param args Arguments:
 * * 0: **angle** - The angle over which to arc the image side-to-side.
 * * 1: **rotation** - Angle to rotate image from vertical center.
 * * 2: **outer_radius** - Set top edge of source image at this radius.
 * * 3: **inner_radius** - Set bottom edge to this radius (radial scaling).
 * @returns Arc instance.
 * @throws {@link InvalidArgument} Thrown when first (angle) or third (outer radius) arguments are too small.
 *
 * @see {@link https://imagemagick.org/api/MagickCore/distort_8c_source.html#l01095 Generating coefficients} for arc
 * distortion at ImageMagick source.
 * @category Reverse Pixel Mapper Factory
 */
export declare function ArcFactory(args: [number, number?, number?, number?], viewport: Viewport): Arc;
