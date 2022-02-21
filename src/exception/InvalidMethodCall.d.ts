import { LensException } from './LensException';
/**
 * Invalid method call exception.
 *
 * @category Exception
 */
export declare class InvalidMethodCall extends LensException {
    /**
     * @param message Error message.
     */
    constructor(message: string);
}
