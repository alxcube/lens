import LensException from './LensException';

/**
 * Exception for unsolvable matrix in Gauss-Jordan elimination
 *
 * @extends LensException
 */
export default class UnsolvableMatrix extends LensException {

    /**
     *
     * @param {string} message
     */
    constructor(message: string) {
        super(message);
        this.name = 'UnsolvableMatrix';
    }
}