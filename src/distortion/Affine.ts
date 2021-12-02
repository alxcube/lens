import LeastSquaresSolver from "../math/LeastSquaresSolver";
import InvalidArgumentsLength from "../exception/InvalidArgumentsLength";
import {perceptibleReciprocal} from "../util";
import Viewport from "../image/Viewport";
import type ReversePixelMapperInterface from "./ReversePixelMapperInterface";
import type {AffineMatrix} from "../types/AffineMatrix";

/**
 * Project coordinates using projection matrix.
 *
 * @private
 * @param {number} x
 * @param {number} y
 * @param {AffineMatrix} matrix Affine matrix.
 * @returns {[number, number]} Mapped coords pair.
 */
export function applyAffineMatrix(x: number, y: number, matrix: AffineMatrix): [number, number] {
    return [
        matrix[0] * x + matrix[1] * y + matrix[2],
        matrix[3] * x + matrix[4] * y + matrix[5]
    ];
}

/**
 * Creates inverted affine matrix from affine matrix.
 *
 * @param {AffineMatrix} matrix Affine matrix.
 * @returns {AffineMatrix} Inverted affine matrix.
 * @see {@link https://imagemagick.org/api/MagickCore/distort_8c_source.html#l00095 Inverting affine matrix at ImageMagick source}
 */
export function invertAffineMatrix(matrix: AffineMatrix): AffineMatrix {
    /* From "Digital Image Warping" by George Wolberg, page 50 */

    const determinant = perceptibleReciprocal(matrix[0] * matrix[4] - matrix[1] * matrix[3]);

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
 * Affine distortion.
 *
 * @implements {ReversePixelMapperInterface}
 * @see {@link https://www.imagemagick.org/Usage/distorts/#affine Affine distortion details at ImageMagick docs}
 * @see {@link https://imagemagick.org/api/MagickCore/distort_8c_source.html#l02443 Affine distortion at ImageMagick source}
 * @tutorial 03.01.affine
 */
export default class Affine implements ReversePixelMapperInterface {
    /**
     * Reverse matrix
     */
    readonly matrix: AffineMatrix;

    /**
     * Forward matrix
     */
    readonly forwardMatrix: AffineMatrix;


    readonly hasPartialDerivatives: true;
    readonly hasConstantPartialDerivatives: true;

    /**
     * @constructor
     * @param {AffineMatrix} matrix Affine matrix.
     */
    constructor(matrix: AffineMatrix) {
        this.matrix = matrix;
        this.forwardMatrix = invertAffineMatrix(matrix);
        this.hasPartialDerivatives = true;
        this.hasConstantPartialDerivatives = true;
    }

    /**
     * Creates affine distortion using control points array.
     *
     * @param {number[]} controlPoints Mappings of control points [u0, v0, x0, y0, ... , un, vn, xn, yn] where
     * (u*, v*) are source (x, y) point and (x*, y*) are destination (x, y) point
     * @returns {Affine}
     * @see {@link https://imagemagick.org/api/MagickCore/distort_8c_source.html#l00501 Generating affine distortion matrix from control points at ImageMagick source}
     */
    public static fromControlPoints(controlPoints: number[]): Affine {
        if (controlPoints.length % 4 !== 0) {
            throw new InvalidArgumentsLength(
                `Number of arguments must be multiple of 4 and at least 4 arguments (1 control point) expected.` +
                `${controlPoints.length} arguments given.`
            );
        }

        /*
         * handle special cases of not enough arguments
         */
        if (controlPoints.length === 4) {
            // Only 1 CP Set Given
            return new Affine([
                1, 0, controlPoints[0] - controlPoints[2],
                0, 1, controlPoints[1] - controlPoints[3]
            ]);
        } else {
            // 2 or more points (usually 3) given.
            // Solve a least squares simultaneous equation for coefficients.
            const leastSquares = new LeastSquaresSolver(3, 2);

            for (let i = 0; i < controlPoints.length; i += 4) {
                let [u, v, x, y] = controlPoints.slice(i, i + 4);

                leastSquares.addTerms([
                    x, y, 1
                ], [u, v]);
            }

            if (controlPoints.length === 8) {
                /*
                 * Only two pairs were given, but we need 3 to solve the affine.
                 * Fake extra coordinates by rotating p1 around p0 by 90 degrees.
                 * x2 = x0 - (y1-y0)   y2 = y0 + (x1-x0)
                 */
                leastSquares.addTerms(
                    [
                        controlPoints[2] - (controlPoints[7] - controlPoints[3]),
                        controlPoints[3] + (controlPoints[6] - controlPoints[2]),
                        1
                    ],
                    [
                        controlPoints[0] - controlPoints[5] + controlPoints[1],
                        controlPoints[1] + controlPoints[4] - controlPoints[0]
                    ]
                );
            }

            const vectors = leastSquares.getVectors();

            return new Affine(
                (vectors[0].concat(vectors[1])) as AffineMatrix
            );
        }
    }

    /**
     * Creates affine distortion using affine matrix.
     *
     * @param {AffineMatrix} matrix Affine projection coefficients: [sx, rx, tx, ry, sy, ty]
     * @returns {Affine}
     * @see {@link https://imagemagick.org/api/MagickCore/distort_8c_source.html#l00609 Generating inverted affine distortion matrix from forward affine matrix at ImageMagick source}
     */
    public static fromForwardMatrix(matrix: AffineMatrix): Affine {
        // TODO: trap test for sx*sy-rx*ry == 0 (determinant = 0, no inverse)

        return new Affine(
            invertAffineMatrix(matrix)
        );
    }

    /**
     * @inheritDoc
     */
    public reverseMap(x: number, y: number): [number, number] {
        return applyAffineMatrix(x, y, this.matrix);
    }

    /**
     * @inheritDoc
     */
    public getValidity(x: number, y: number): 1 {
        return 1;
    }

    /**
     * @inheritDoc
     */
    public getPartialDerivatives(
        x: number,
        y: number
    ): [number, number, number, number] {
        return [
            this.matrix[0],
            this.matrix[1],
            this.matrix[3],
            this.matrix[4]
        ];
    }

    /**
     * Maps source coords into destination coords.
     *
     * @param {number} x X-coordinate of source image point.
     * @param {number} y Y-coordinate of source image point.
     * @returns {[number, number]} Forward mapped destination image coords.
     */
    public forwardMap(x: number, y: number): [number, number] {
        return applyAffineMatrix(x, y, this.forwardMatrix);
    }

    /**
     * Returns best fit viewport for distortion, using forward mapping for image apexes (corners).
     *
     * @param {Viewport} viewport
     * @returns {Viewport}
     */
    public getBestFitViewport(viewport: Viewport): Viewport {
        const u1 = viewport.x1,
            v1 = viewport.y1,
            u2 = viewport.x2 + 1,
            v2 = viewport.y2 + 1,
            [x, y] = this.forwardMap(u1, v1),
            bestFit = new Viewport(x, y, x, y);

        [[u2, v1], [u2, v2], [u1, v2]].forEach((apex: [number, number]) => bestFit.expand(...this.forwardMap(...apex)));

        bestFit.fixBounds();

        return bestFit;
    }
}