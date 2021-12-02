import type ReversePixelMapperInterface from "./ReversePixelMapperInterface";
import type Viewport from "../image/Viewport";
import { PerspectiveMatrix } from "../types/PerspectiveMatrix";
/**
 * Creates inverted perspective matrix from perspective matrix.
 *
 * @param {PerspectiveMatrix} matrix Perspective matrix.
 * @returns {PerspectiveMatrix} Inverted perspective matrix.
 * @see {@link https://imagemagick.org/api/MagickCore/distort_8c_source.html#l00109 Inverting perspective matrix at ImageMagick source}
 */
export declare function invertPerspectiveMatrix(matrix: PerspectiveMatrix): PerspectiveMatrix;
/**
 * Project coordinates using projection matrix
 *
 * @param {number} x
 * @param {number} y
 * @param {PerspectiveMatrix} matrix Perspective matrix.
 * @returns {[number, number]} Mapped coords pair.
 * @tutorial 03.02.perspective
 */
export declare function applyPerspectiveMatrix(x: number, y: number, matrix: PerspectiveMatrix): [number, number];
/**
 * @summary Perspective Distortion (a ratio of affine distortions).
 *
 * @description <pre>
 *
 *     p(x,y)    c0*x + c1*y + c2
 * u = ------ = ------------------
 *     r(x,y)    c6*x + c7*y + 1
 *
 *     q(x,y)    c3*x + c4*y + c5
 * v = ------ = ------------------
 *      r(x,y)    c6*x + c7*y + 1
 *
 * denominator = Sign of 'r', or the denominator affine, for the actual image.
 * This determines what part of the distorted image is 'ground'
 * side of the horizon, the other part is 'sky' or invalid.
 * Valid values are  +1.0  or  -1.0  only.
 * </pre>
 *
 * @implements {ReversePixelMapperInterface}
 * @see {@link https://www.imagemagick.org/Usage/distorts/#perspective Perspective distortion details at ImageMagick docs}
 * @see {@link https://imagemagick.org/api/MagickCore/distort_8c_source.html#l02450 Perspective distortion at ImageMagick source}
 */
export default class Perspective implements ReversePixelMapperInterface {
    readonly matrix: PerspectiveMatrix;
    readonly denominator: number;
    readonly forwardMatrix: PerspectiveMatrix;
    readonly hasPartialDerivatives: true;
    readonly hasConstantPartialDerivatives: false;
    /**
     *
     * @param {PerspectiveMatrix} reverseMatrix Perspective projection matrix for reverse pixel mapping.
     * @param {number} denominator Denominator for mapping validity calculation.
     */
    constructor(reverseMatrix: PerspectiveMatrix, denominator: number);
    /**
     * Creates perspective distortion using control points array.
     *
     * @param {number[]} controlPoints Mappings of control points [u0, v0, x0, y0, ... , un, vn, xn, yn] where
     * (u*, v*) are source (x, y) point and (x*, y*) are destination (x, y) point.
     * @returns {Perspective} New instance.
     * @see {@link https://imagemagick.org/api/MagickCore/distort_8c_source.html#l00745 Generating perspective distortion matrix from control points at ImageMagick source}
     */
    static fromControlPoints(controlPoints: number[]): Perspective;
    /**
     * Creates perspective distortion using perspective matrix.
     *
     * @param {PerspectiveMatrix} matrix Perspective matrix.
     * @returns {Perspective}
     * @see {@link https://imagemagick.org/api/MagickCore/distort_8c_source.html#l00853 Generating inverted perspective distortion matrix from forward perspective matrix at ImageMagick docs}
     */
    static fromForwardMatrix(matrix: PerspectiveMatrix): Perspective;
    /**
     * @inheritDoc
     */
    reverseMap(x: number, y: number): [number, number];
    /**
     * @inheritDoc
     */
    getValidity(x: number, y: number, scaling: number): number;
    /**
     * @inheritDoc
     */
    getPartialDerivatives(x: number, y: number): [number, number, number, number];
    /**
     * @inheritDoc
     */
    forwardMap(u: number, v: number): [number, number];
    getBestFitViewport(viewport: Viewport): Viewport;
}
