import { LensException } from './LensException';
/**
 * Exception for unsolvable matrix in Gauss-Jordan elimination.
 *
 * @category Exception
 */
export declare class UnsolvableMatrix extends LensException {
    /**
     * @param message Error message.
     */
    constructor(message: string);
}
