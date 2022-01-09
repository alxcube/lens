import LensException from './LensException';

/**
 * Invalid Argument Exception.
 */
export default class InvalidArgument extends LensException {
    /**
     *
     * @param message Error message.
     */
    constructor(message: string) {
        super(message);
        this.name = 'InvalidArgument';
    }
}