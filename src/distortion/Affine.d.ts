import Viewport from "../image/Viewport";
import type ReversePixelMapperInterface from "./ReversePixelMapperInterface";
import type { AffineMatrix } from "../types/AffineMatrix";
/**
 * Project coordinates using projection matrix.
 *
 * @internal
 * @param x X-coordinate.
 * @param y Y-coordinate.
 * @param matrix Affine matrix.
 * @returns Mapped coords pair.
 */
export declare function applyAffineMatrix(x: number, y: number, matrix: AffineMatrix): [number, number];
/**
 * Creates inverted affine matrix from affine matrix.
 *
 * @param matrix Affine matrix.
 * @returns Inverted affine matrix.
 * @see {@link https://imagemagick.org/api/MagickCore/distort_8c_source.html#l00095 Inverting affine matrix at ImageMagick source}
 */
export declare function invertAffineMatrix(matrix: AffineMatrix): AffineMatrix;
/**
 * Affine distortion.
 *
 * @see {@link https://www.imagemagick.org/Usage/distorts/#affine Affine distortion details at ImageMagick docs}
 * @see {@link https://imagemagick.org/api/MagickCore/distort_8c_source.html#l02443 Affine distortion at ImageMagick source}
 */
export default class Affine implements ReversePixelMapperInterface {
    /**
     * Reverse matrix.
     */
    readonly matrix: AffineMatrix;
    /**
     * Forward matrix.
     */
    readonly forwardMatrix: AffineMatrix;
    /**
     * @inheritDoc
     */
    readonly hasConstantPartialDerivatives: true;
    /**
     * @param matrix Affine matrix.
     */
    constructor(matrix: AffineMatrix);
    /**
     * Creates affine distortion using control points array.
     *
     * @param controlPoints Mappings of control points [u0, v0, x0, y0, ... , un, vn, xn, yn] where
     * (u*, v*) are source (x, y) point and (x*, y*) are destination (x, y) point.
     * @returns Affine instance.
     * @see {@link https://imagemagick.org/api/MagickCore/distort_8c_source.html#l00501 Generating affine distortion matrix from control points at ImageMagick source}
     */
    static fromControlPoints(controlPoints: number[]): Affine;
    /**
     * Creates affine distortion using affine matrix.
     *
     * @param matrix Affine projection coefficients: [sx, rx, tx, ry, sy, ty].
     * @returns Affine instance.
     * @see {@link https://imagemagick.org/api/MagickCore/distort_8c_source.html#l00609 Generating inverted affine distortion matrix from forward affine matrix at ImageMagick source}
     */
    static fromForwardMatrix(matrix: AffineMatrix): Affine;
    /**
     * Maps source coords into destination coords.
     *
     * @param x
     * @param y
     * @returns Reverse mapped coordinates pair.
     */
    reverseMap(x: number, y: number): [number, number];
    /**
     * @inheritDoc
     */
    getValidity(x: number, y: number): 1;
    /**
     * @inheritDoc
     */
    getPartialDerivatives(x: number, y: number): [number, number, number, number];
    /**
     * @inheritDoc
     */
    forwardMap(u: number, v: number): [number, number];
    /**
     * @inheritDoc
     */
    getBestFitViewport(viewport: Viewport): Viewport;
}
