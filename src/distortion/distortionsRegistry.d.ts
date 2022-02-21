import { Viewport } from "../image/index";
import { DistortionFactory } from "./DistortionFactory";
import { ReversePixelMapper } from "./ReversePixelMapper";
/**
 * Checks if given name is reserved for inbuilt distortions.
 *
 * @param name
 *
 * @category Reverse Pixel Mapper
 */
export declare function isReservedDistortionName(name: string): boolean;
/**
 * Checks if distortion under given name is registered.
 *
 * @param name Distortion name.
 *
 * @category Reverse Pixel Mapper
 */
export declare function isRegisteredDistortionName(name: string): boolean;
/**
 * Registers reverse pixel mapper (distortion) factory under given name.
 *
 * @param name Distortion name.
 * @param factory Distortion factory.
 * @param [replace=false] Replace existing registered factory if true.
 * @throws {@link InvalidArgument} When trying to register distortion under name which is already registered and not
 * forced to be replaced.
 * @throws {@link ReservedName} When trying to register distortion under reserved name.
 *
 * @category Reverse Pixel Mapper
 */
export declare function registerDistortionFactory(name: string, factory: DistortionFactory, replace?: boolean): void;
/**
 * Unregisters distortion under given name.
 *
 * @param name Distortion name.
 * @throws {@link ReservedName} When trying to unregister distortion under reserved name.
 *
 * @category Reverse Pixel Mapper
 */
export declare function unregisterDistortionFactory(name: string): void;
/**
 * Returns distortion factory from registry by name.
 *
 * @param name Distortion name.
 * @returns Distortion factory.
 * @throws {@link NotFound} When distortion under given name can't be found.
 *
 * @category Reverse Pixel Mapper
 */
export declare function getDistortionFactory(name: string): DistortionFactory;
/**
 * Creates distortion using its name, arguments and optionally a source image viewport.
 *
 * @param name Distortion name.
 * @param args Distortion arguments.
 * @param [viewport] Source image viewport.
 * @throws {@link NotFound}
 *
 * @category Reverse Pixel Mapper
 */
export declare function resolveDistortion(name: string, args: number[], viewport?: Viewport): ReversePixelMapper;
