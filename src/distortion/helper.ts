import {AffineMatrix} from "./AffineMatrix";
import {PerspectiveMatrix} from "./PerspectiveMatrix";
import {perceptibleReciprocal} from "../util";
import {InvalidArgument} from "../exception/InvalidArgument";
import {Viewport} from "../image/Viewport";
import {ReversePixelMapper} from "./ReversePixelMapper";
import {get as getDistortionFactory} from "./distortionsRegistry";
import {ReversePixelMapperWithEwaSupport} from "./ReversePixelMapperWithEwaSupport";
import {ReversePixelMapperWithBestFit} from "./ReversePixelMapperWithBestFit";

/**
 * Project coordinates using affine projection matrix.
 *
 * @param x X-coordinate.
 * @param y Y-coordinate.
 * @param matrix Affine matrix.
 * @returns Mapped coords pair.
 */
export function applyAffineMatrix(x: number, y: number, matrix: AffineMatrix): [number, number] {
    return [
        matrix[0] * x + matrix[1] * y + matrix[2],
        matrix[3] * x + matrix[4] * y + matrix[5]
    ];
}

/**
 * Project coordinates using projection matrix.
 *
 * @param x X-coordinate.
 * @param y Y-coordinate.
 * @param matrix Perspective matrix.
 * @returns Mapped coords pair.
 */
export function applyPerspectiveMatrix(x: number, y: number, matrix: PerspectiveMatrix): [number, number] {
    let p = matrix[0] * x + matrix[1] * y + matrix[2],
        q = matrix[3] * x + matrix[4] * y + matrix[5],
        r = matrix[6] * x + matrix[7] * y + 1;

    return [p / r, q / r];
}

/**
 * Creates inverted affine matrix from affine matrix.
 *
 * @param matrix Affine matrix.
 * @returns Inverted affine matrix.
 * @see {@link https://imagemagick.org/api/MagickCore/distort_8c_source.html#l00095 Inverting affine matrix at ImageMagick source}
 */
export function invertAffineMatrix(matrix: AffineMatrix): AffineMatrix {
    /* From "Digital Image Warping" by George Wolberg, page 50 */

    const determinant = perceptibleReciprocal(matrix[0] * matrix[4] - matrix[1] * matrix[3]);

    if (!determinant) {
        throw new InvalidArgument("Given matrix can't be inverted");
    }

    return [
        determinant * matrix[4],
        determinant * (-matrix[1]),
        determinant * (matrix[1] * matrix[5] - matrix[2] * matrix[4]),
        determinant * (-matrix[3]),
        determinant * matrix[0],
        determinant * (matrix[2] * matrix[3] - matrix[0] * matrix[5])
    ];
}

/**
 * Creates inverted perspective matrix from perspective matrix.
 *
 * @param matrix Perspective matrix.
 * @returns Inverted perspective matrix.
 * @see {@link https://imagemagick.org/api/MagickCore/distort_8c_source.html#l00109 Inverting perspective matrix at ImageMagick source}
 */
export function invertPerspectiveMatrix(matrix: PerspectiveMatrix): PerspectiveMatrix {
    const determinant = perceptibleReciprocal(matrix[0] * matrix[4] - matrix[3] * matrix[1]);

    if (!determinant) {
        throw new InvalidArgument("Given matrix can't be inverted");
    }

    return [
        determinant * (matrix[4] - matrix[7] * matrix[5]),
        determinant * (matrix[7] * matrix[2] - matrix[1]),
        determinant * (matrix[1] * matrix[5] - matrix[4] * matrix[2]),
        determinant * (matrix[6] * matrix[5] - matrix[3]),
        determinant * (matrix[0] - matrix[6] * matrix[2]),
        determinant * (matrix[3] * matrix[2] - matrix[0] * matrix[5]),
        determinant * (matrix[3] * matrix[7] - matrix[6] * matrix[4]),
        determinant * (matrix[6] * matrix[1] - matrix[0] * matrix[7])
    ];
}

/**
 * Creates distortion using its name, arguments and optionally a source image viewport.
 *
 * @param name Distortion name.
 * @param args Distortion arguments.
 * @param [viewport] Source image viewport.
 * @throws {@link InvalidArgument}
 */
export function createDistortion(name: string, args: number[], viewport?: Viewport): ReversePixelMapper {
    return getDistortionFactory(name).call(null, args, viewport);
}

/**
 * Checks if object implements ReversePixelMapper interface.
 *
 * @param obj
 */
export function isReversePixelMapper(obj: any): obj is ReversePixelMapper {
    return typeof obj === 'object' && obj !== null &&
        'reverseMap' in obj && typeof obj.reverseMap === 'function' &&
        'getValidity' in obj && typeof obj.getValidity === 'function';
}

/**
 * Checks if object implements ReversePixelMapperWithEwaSupport interface.
 *
 * @param obj
 */
export function isSupportingEwa(obj: any): obj is ReversePixelMapperWithEwaSupport {
    return (isReversePixelMapper(obj) as boolean) &&
        'hasConstantPartialDerivatives' in obj && typeof obj.hasConstantPartialDerivatives === 'boolean' &&
        'getPartialDerivatives' in obj && typeof obj.getPartialDerivatives === 'function';
}

/**
 * Checks if object implements ReversePixelMapperWithBestFit interface.
 *
 * @param obj
 */
export function isSupportingBestFit(obj: any): obj is ReversePixelMapperWithBestFit {
    return (isReversePixelMapper(obj) as boolean) &&
        'getBestFitViewport' in obj && typeof obj.getBestFitViewport === 'function';
}