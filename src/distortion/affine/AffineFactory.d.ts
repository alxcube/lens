import { Affine } from "./Affine";
/**
 * Creates affine distortion using control points array.
 *
 * @param controlPoints Mappings of control points [u0, v0, x0, y0, ... , un, vn, xn, yn] where
 * (u*, v*) are source (x, y) point and (x*, y*) are destination (x, y) point.
 * @returns Affine instance.
 * @see {@link https://imagemagick.org/api/MagickCore/distort_8c_source.html#l00501 Generating affine distortion matrix from control points at ImageMagick source}
 * @category Reverse Pixel Mapper Factory
 */
export declare function AffineFactory(controlPoints: number[]): Affine;
