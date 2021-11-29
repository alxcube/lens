import LensException from './LensException';

/**
 * Invalid Argument Exception.
 *
 * @extends LensException
 */
export default class InvalidMethodCall extends LensException {
    /**
     *
     * @param {string} message
     */
    constructor(message: string) {
        super(message);
        this.name = 'InvalidMethodCall';
    }
}