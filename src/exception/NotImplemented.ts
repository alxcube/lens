import LensException from './LensException';

/**
 * Exception for not implemented functionality calls.
 */
export default class NotImplemented extends LensException {
    /**
     * @param message Error message.
     */
    constructor(message: string) {
        super(message);
        this.name = 'NotImplemented';
    }
}