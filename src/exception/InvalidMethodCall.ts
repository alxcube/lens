import LensException from './LensException';

/**
 * Invalid method call exception.
 */
export default class InvalidMethodCall extends LensException {
    /**
     *
     * @param message Error message.
     */
    constructor(message: string) {
        super(message);
        this.name = 'InvalidMethodCall';
    }
}