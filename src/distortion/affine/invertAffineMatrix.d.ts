import { AffineMatrix } from "./AffineMatrix";
/**
 * Creates inverted affine matrix from affine matrix.
 *
 * @param matrix Affine matrix.
 * @returns Inverted affine matrix.
 * @see {@link https://imagemagick.org/api/MagickCore/distort_8c_source.html#l00095 Inverting affine matrix at ImageMagick source}
 */
export declare function invertAffineMatrix(matrix: AffineMatrix): AffineMatrix;
