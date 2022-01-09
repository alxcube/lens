import LensException from './LensException';

/**
 * Exception for cases when invalid number of arguments passed.
 *
 */
export default class InvalidArgumentsLength extends LensException {
    /**
     *
     * @param message Error message.
     */
    constructor(message: string) {
        super(message);
        this.name = 'InvalidArgumentsLength';
    }
}