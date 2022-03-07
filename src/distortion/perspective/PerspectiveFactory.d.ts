import { Perspective } from "./Perspective";
/**
 * Creates perspective distortion using control points array.
 *
 * @param controlPoints Mappings of control points [u0, v0, x0, y0, ... , un, vn, xn, yn] where
 * (u*, v*) are source (x, y) point and (x*, y*) are destination (x, y) point.
 * @returns Perspective instance.
 * @see {@link https://imagemagick.org/api/MagickCore/distort_8c_source.html#l00745 Generating perspective distortion matrix from control points at ImageMagick source}
 * @category Reverse Pixel Mapper Factory
 */
export declare function PerspectiveFactory(controlPoints: number[]): Perspective;
