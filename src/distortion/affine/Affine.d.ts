import { Viewport } from "../../image/Viewport";
import { AffineMatrix } from "./AffineMatrix";
import { ReversePixelMapperWithEwaSupport } from "../ReversePixelMapperWithEwaSupport";
import { ReversePixelMapperWithBestFit } from "../ReversePixelMapperWithBestFit";
import { ForwardPixelMapper } from "../ForwardPixelMapper";
/**
 * Affine distortion.
 *
 * @see {@link https://www.imagemagick.org/Usage/distorts/#affine Affine distortion details at ImageMagick docs}
 * @see {@link https://imagemagick.org/api/MagickCore/distort_8c_source.html#l02443 Affine distortion at ImageMagick source}
 * @category Reverse Pixel Mapper
 */
export declare class Affine implements ReversePixelMapperWithEwaSupport, ReversePixelMapperWithBestFit, ForwardPixelMapper {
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
