/**
 * Base Lens exception
 *
 * @extends Error
 */
export default class LensException extends Error {

    /**
     *
     * @param {string} message
     */
    constructor(message: string) {
        super(message);
        this.name = 'LensException';

        if (typeof (Error as any).captureStackTrace === 'function') {
            (Error as any).captureStackTrace(this, this.constructor);
        } else {
            this.stack = (new Error(message)).stack;
        }
    }
}