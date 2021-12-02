import Viewport from "../image/Viewport";
import type ReversePixelMapperInterface from "./ReversePixelMapperInterface";
import type { AffineMatrix } from "../types/AffineMatrix";
/**
 * Project coordinates using projection matrix.
 *
 * @private
 * @param {number} x
 * @param {number} y
 * @param {AffineMatrix} matrix Affine matrix.
 * @returns {[number, number]} Mapped coords pair.
 */
export declare function applyAffineMatrix(x: number, y: number, matrix: AffineMatrix): [number, number];
/**
 * Creates inverted affine matrix from affine matrix.
 *
 * @param {AffineMatrix} matrix Affine matrix.
 * @returns {AffineMatrix} Inverted affine matrix.
 * @see {@link https://imagemagick.org/api/MagickCore/distort_8c_source.html#l00095 Inverting affine matrix at ImageMagick source}
 */
export declare function invertAffineMatrix(matrix: AffineMatrix): AffineMatrix;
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
    constructor(matrix: AffineMatrix);
    /**
     * Creates affine distortion using control points array.
     *
     * @param {number[]} controlPoints Mappings of control points [u0, v0, x0, y0, ... , un, vn, xn, yn] where
     * (u*, v*) are source (x, y) point and (x*, y*) are destination (x, y) point
     * @returns {Affine}
     * @see {@link https://imagemagick.org/api/MagickCore/distort_8c_source.html#l00501 Generating affine distortion matrix from control points at ImageMagick source}
     */
    static fromControlPoints(controlPoints: number[]): Affine;
    /**
     * Creates affine distortion using affine matrix.
     *
     * @param {AffineMatrix} matrix Affine projection coefficients: [sx, rx, tx, ry, sy, ty]
     * @returns {Affine}
     * @see {@link https://imagemagick.org/api/MagickCore/distort_8c_source.html#l00609 Generating inverted affine distortion matrix from forward affine matrix at ImageMagick source}
     */
    static fromForwardMatrix(matrix: AffineMatrix): Affine;
    /**
     * @inheritDoc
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
     * Maps source coords into destination coords.
     *
     * @param {number} x X-coordinate of source image point.
     * @param {number} y Y-coordinate of source image point.
     * @returns {[number, number]} Forward mapped destination image coords.
     */
    forwardMap(x: number, y: number): [number, number];
    /**
     * Returns best fit viewport for distortion, using forward mapping for image apexes (corners).
     *
     * @param {Viewport} viewport
     * @returns {Viewport}
     */
    getBestFitViewport(viewport: Viewport): Viewport;
}
