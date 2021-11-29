import LensException from './LensException';

/**
 * Exception for cases when invalid number of arguments passed
 *
 * @extends LensException
 */
export default class InvalidArgumentsLength extends LensException {
    /**
     *
     * @param {string} message
     */
    constructor(message: string) {
        super(message);
        this.name = 'InvalidArgumentsLength';
    }
}