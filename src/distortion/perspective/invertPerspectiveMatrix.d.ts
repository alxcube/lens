import { PerspectiveMatrix } from "./PerspectiveMatrix";
/**
 * Creates inverted perspective matrix from perspective matrix.
 *
 * @param matrix Perspective matrix.
 * @returns Inverted perspective matrix.
 * @see {@link https://imagemagick.org/api/MagickCore/distort_8c_source.html#l00109 Inverting perspective matrix at ImageMagick source}
 */
export declare function invertPerspectiveMatrix(matrix: PerspectiveMatrix): PerspectiveMatrix;
