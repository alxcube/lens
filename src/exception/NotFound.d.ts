import { InvalidArgument } from "./InvalidArgument";
/**
 * Exception for not found entities resolution.
 */
export declare class NotFound extends InvalidArgument {
    /**
     * @param message Error message.
     */
    constructor(message: string);
}
