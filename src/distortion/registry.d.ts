import type { DistortionFactory } from "../types/DistortionFactory";
export declare function isRegisteredName(name: string): boolean;
export declare function registerDistortionFactory(name: string, factory: DistortionFactory, replace?: boolean): void;
export declare function unregisterDistortionFactory(name: string): void;
/**
 *
 * @param {string} name
 * @returns {DistortionFactory}
 * @throws {LensException}
 */
export declare function getDistortionFactory(name: string): DistortionFactory;
