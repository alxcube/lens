import { AffineMatrix } from "./AffineMatrix";
import { PerspectiveMatrix } from "./PerspectiveMatrix";
import { Viewport } from "../image/Viewport";
import { ReversePixelMapper } from "./ReversePixelMapper";
import { ReversePixelMapperWithEwaSupport } from "./ReversePixelMapperWithEwaSupport";
import { ReversePixelMapperWithBestFit } from "./ReversePixelMapperWithBestFit";
/**
 * Project coordinates using affine projection matrix.
 *
 * @param x X-coordinate.
 * @param y Y-coordinate.
 * @param matrix Affine matrix.
 * @returns Mapped coords pair.
 */
export declare function applyAffineMatrix(x: number, y: number, matrix: AffineMatrix): [number, number];
/**
 * Project coordinates using projection matrix.
 *
 * @param x X-coordinate.
 * @param y Y-coordinate.
 * @param matrix Perspective matrix.
 * @returns Mapped coords pair.
 */
export declare function applyPerspectiveMatrix(x: number, y: number, matrix: PerspectiveMatrix): [number, number];
/**
 * Creates inverted affine matrix from affine matrix.
 *
 * @param matrix Affine matrix.
 * @returns Inverted affine matrix.
 * @see {@link https://imagemagick.org/api/MagickCore/distort_8c_source.html#l00095 Inverting affine matrix at ImageMagick source}
 */
export declare function invertAffineMatrix(matrix: AffineMatrix): AffineMatrix;
/**
 * Creates inverted perspective matrix from perspective matrix.
 *
 * @param matrix Perspective matrix.
 * @returns Inverted perspective matrix.
 * @see {@link https://imagemagick.org/api/MagickCore/distort_8c_source.html#l00109 Inverting perspective matrix at ImageMagick source}
 */
export declare function invertPerspectiveMatrix(matrix: PerspectiveMatrix): PerspectiveMatrix;
/**
 * Creates distortion using its name, arguments and optionally a source image viewport.
 *
 * @param name Distortion name.
 * @param args Distortion arguments.
 * @param [viewport] Source image viewport.
 * @throws {@link InvalidArgument}
 */
export declare function createDistortion(name: string, args: number[], viewport?: Viewport): ReversePixelMapper;
/**
 * Checks if object implements ReversePixelMapper interface.
 *
 * @param obj
 */
export declare function isReversePixelMapper(obj: any): obj is ReversePixelMapper;
/**
 * Checks if object implements ReversePixelMapperWithEwaSupport interface.
 *
 * @param obj
 */
export declare function isSupportingEwa(obj: any): obj is ReversePixelMapperWithEwaSupport;
/**
 * Checks if object implements ReversePixelMapperWithBestFit interface.
 *
 * @param obj
 */
export declare function isSupportingBestFit(obj: any): obj is ReversePixelMapperWithBestFit;
