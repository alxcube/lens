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
    public x1: number;

    /**
     * Top edge coordinate of viewport.
     * @type {number}
     */
    public y1: number;

    /**
     * Right edge coordinate of viewport.
     * @type {number}
     */
    public x2: number;

    /**
     * Bottom edge coordinate of viewport.
     * @type {number}
     */
    public y2: number;
    /**
     *
     * @param {number} x1 Left edge coordinate of viewport.
     * @param {number} y1 Top edge coordinate  of viewport.
     * @param {number} x2 Right edge coordinate of viewport.
     * @param {number} y2 Bottom edge coordinate of viewport.
     */
    constructor(
        x1: number,
        y1: number,
        x2: number,
        y2: number
    ) {
        /**
         * Left edge coordinate of viewport.
         *
         * @type {number}
         */
        this.x1 = x1;

        /**
         * Top edge coordinate of viewport.
         * @type {number}
         */
        this.y1 = y1;

        /**
         * Right edge coordinate of viewport.
         * @type {number}
         */
        this.x2 = x2;

        /**
         * Bottom edge coordinate of viewport.
         * @type {number}
         */
        this.y2 = y2;
    }

    /**
     * Returns virtual viewport width -- same as image actual getWidth.
     *
     * @returns {number}
     */
    getWidth(): number {
        return this.x2 - this.x1 + 1;
    }

    /**
     * Returns virtual viewport height -- same as image actual height.
     *
     * @returns {number}
     */
    getHeight(): number {
        return this.y2 - this.y1 + 1;
    }

    /**
     * Returns viewport area.
     *
     * @returns {number}
     */
    getArea(): number {
        return this.getWidth() * this.getHeight();
    }

    /**
     * Checks if viewport contains given coords.
     *
     * @param {number} x
     * @param {number} y
     * @returns {boolean}
     */
    contains(x: number, y: number): boolean {
        return x >= this.x1 && x <= this.x2 && y >= this.y1 && y <= this.y2;
    }

    /**
     * Expands viewport to contain given coords.
     *
     * @param {number} x
     * @param {number} y
     * @returns {this}
     */
    expand(x: number, y: number): this {
        this.x1 = Math.min(this.x1, x);
        this.x2 = Math.max(this.x2, x);
        this.y1 = Math.min(this.y1, y);
        this.y2 = Math.max(this.y2, y);
        return this;
    }

    /**
     * Clones viewport into new instance.
     *
     * @returns {Viewport}
     */
    clone(): Viewport {
        return new Viewport(this.x1, this.y1, this.x2, this.y2);
    }

    /**
     * Fix bounds after best fit viewport calculation.
     *
     * @returns {this}
     */
    fixBounds(): this {
        this.x1 = Math.floor(this.x1 - 0.5);
        this.y1 = Math.floor(this.y1 - 0.5);
        this.x2 = Math.ceil(this.x2 - 0.5);
        this.y2 = Math.ceil(this.y2 - 0.5);
        return this;
    }

    /**
     * Scales viewport bounds.
     *
     * @param {number} scale
     * @returns {this}
     */
    scale(scale: number): this {
        this.x1 = Math.round(this.x1 * scale);
        this.y1 = Math.round(this.y1 * scale);
        this.x2 = Math.round(this.x2 * scale);
        this.y2 = Math.round(this.y2 * scale);
        return this;
    }

    /**
     * Resets viewport offset.
     *
     * @returns {this}
     */
    reset(): this {
        let width = this.getWidth(),
            height = this.getHeight();
        this.x1 = 0;
        this.y1 = 0;
        this.x2 = this.x1 + width - 1;
        this.y2 = this.y1 + height - 1;
        return this;
    }

    /**
     * Sets viewport offset
     *
     * @param {number} x
     * @param {number} y
     * @returns {this}
     */
    offset(x: number, y: number): this {
        this.x1 += x;
        this.y1 += y;
        this.x2 += x;
        this.y2 += y;
        return this;
    }
}