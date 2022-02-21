import { ViewportLiteral } from "./ViewportLiteral";
/**
 * Type guard for viewport literal.
 *
 * @param obj
 *
 * @category Image Adapter
 */
export declare function isViewportLiteral(obj: any): obj is ViewportLiteral;
/**
 * Virtual viewport class.
 * Represents image's virtual position at it's coordinate space.
 *
 * @see {@link https://www.imagemagick.org/Usage/basics/#page Virtual canvas offset} at ImageMagick docs.
 *
 * @category Image Adapter
 */
export declare class Viewport {
    /**
     * Left edge coordinate of viewport.
     */
    x1: number;
    /**
     * Top edge coordinate of viewport.
     */
    y1: number;
    /**
     * Right edge coordinate of viewport.
     */
    x2: number;
    /**
     * Bottom edge coordinate of viewport.
     */
    y2: number;
    /**
     * @param x1 Left edge coordinate of viewport.
     * @param y1 Top edge coordinate  of viewport.
     * @param x2 Right edge coordinate of viewport.
     * @param y2 Bottom edge coordinate of viewport.
     */
    constructor(x1: number, y1: number, x2: number, y2: number);
    /**
     * Creates Viewport instance from viewport literal.
     * @param obj
     */
    static fromLiteral(obj: ViewportLiteral): Viewport;
    /**
     * Returns virtual viewport width -- same as image actual width.
     */
    getWidth(): number;
    /**
     * Returns virtual viewport height -- same as image actual height.
     */
    getHeight(): number;
    /**
     * Returns viewport area.
     */
    getArea(): number;
    /**
     * Checks if viewport contains given coords.
     *
     * @param x X-coordinate.
     * @param y Y-coordinate.
     */
    contains(x: number, y: number): boolean;
    /**
     * Expands viewport to contain given coords.
     *
     * @param x X-coordinate.
     * @param y Y-coordinate.
     */
    expand(x: number, y: number): this;
    /**
     * Clones viewport into new instance.
     *
     * @returns New Viewport instance with same dimensions.
     */
    clone(): Viewport;
    /**
     * Fix bounds after best fit viewport calculation.
     */
    fixBounds(): this;
    /**
     * Scales viewport bounds.
     *
     * @param scale Scale value.
     */
    scale(scale: number): this;
    /**
     * Resets viewport offset.
     */
    reset(): this;
    /**
     * Sets viewport offset.
     *
     * @param x X-offset.
     * @param y Y-offset.
     */
    offset(x: number, y: number): this;
}
