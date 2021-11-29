/**
 * @summary Virtual viewport class.
 *
 * @description Represents image's virtual position at it's coordinate space.
 *
 * @see {@link https://www.imagemagick.org/Usage/basics/#page Virtual canvas offset} at ImageMagick docs.
 * @tutorial 02.06.virtual-viewport
 */
export default class Viewport {
    /**
     * Left edge coordinate of viewport.
     *
     * @type {number}
     */
    x1: number;
    /**
     * Top edge coordinate of viewport.
     * @type {number}
     */
    y1: number;
    /**
     * Right edge coordinate of viewport.
     * @type {number}
     */
    x2: number;
    /**
     * Bottom edge coordinate of viewport.
     * @type {number}
     */
    y2: number;
    /**
     *
     * @param {number} x1 Left edge coordinate of viewport.
     * @param {number} y1 Top edge coordinate  of viewport.
     * @param {number} x2 Right edge coordinate of viewport.
     * @param {number} y2 Bottom edge coordinate of viewport.
     */
    constructor(x1: number, y1: number, x2: number, y2: number);
    /**
     * Returns virtual viewport width -- same as image actual getWidth.
     *
     * @returns {number}
     */
    getWidth(): number;
    /**
     * Returns virtual viewport height -- same as image actual height.
     *
     * @returns {number}
     */
    getHeight(): number;
    /**
     * Returns viewport area.
     *
     * @returns {number}
     */
    getArea(): number;
    /**
     * Checks if viewport contains given coords.
     *
     * @param {number} x
     * @param {number} y
     * @returns {boolean}
     */
    contains(x: number, y: number): boolean;
    /**
     * Expands viewport to contain given coords.
     *
     * @param {number} x
     * @param {number} y
     * @returns {this}
     */
    expand(x: number, y: number): this;
    /**
     * Clones viewport into new instance.
     *
     * @returns {Viewport}
     */
    clone(): Viewport;
    /**
     * Fix bounds after best fit viewport calculation.
     *
     * @returns {this}
     */
    fixBounds(): this;
    /**
     * Scales viewport bounds.
     *
     * @param {number} scale
     * @returns {this}
     */
    scale(scale: number): this;
    /**
     * Resets viewport offset.
     *
     * @returns {this}
     */
    reset(): this;
    /**
     * Sets viewport offset
     *
     * @param {number} x
     * @param {number} y
     * @returns {this}
     */
    offset(x: number, y: number): this;
}
