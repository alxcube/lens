import LensException from './LensException';

/**
 * Invalid Argument Exception.
 *
 * @extends LensException
 */
export default class InvalidArgument extends LensException {
    /**
     *
     * @param {string} message
     */
    constructor(message: string) {
        super(message);
        this.name = 'InvalidArgument';
    }
}