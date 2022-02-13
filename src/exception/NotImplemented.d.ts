import { InvalidArgument } from "./InvalidArgument";
/**
 * Exception for not implemented functionality calls.
 */
export declare class NotImplemented extends InvalidArgument {
    /**
     * @param message Error message.
     */
    constructor(message: string);
}
