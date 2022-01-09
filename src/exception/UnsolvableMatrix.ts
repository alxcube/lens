import LensException from './LensException';

/**
 * Exception for unsolvable matrix in Gauss-Jordan elimination.
 */
export default class UnsolvableMatrix extends LensException {

    /**
     *
     * @param message Error message.
     */
    constructor(message: string) {
        super(message);
        this.name = 'UnsolvableMatrix';
    }
}