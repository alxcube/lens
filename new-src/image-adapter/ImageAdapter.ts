import type { Color } from "../types";
import type { InterpolationMethod } from "./InterpolationMethod";
import type { Viewport } from "./Viewport";
import type { VirtualPixelMethod } from "./VirtualPixelMethod";

/**
 * Image adapter interface.
 */
export interface ImageAdapter<ResourceType> {
  /**
   * Image width.
   */
  readonly width: number;

  /**
   * Image height.
   */
  readonly height: number;

  /**
   * Returns image virtual viewport.
   */
  getViewport(): Viewport;

  /**
   * Sets image virtual viewport.
   *
   * @param viewport
   */
  setViewport(viewport: Viewport): void;

  /**
   * Returns image background color.
   */
  getBackgroundColor(): Color;

  /**
   * Sets image background color.
   *
   * @param color
   */
  setBackgroundColor(color: Color): void;

  /**
   * Returns image virtual pixel method.
   */
  getVirtualPixelMethod(): VirtualPixelMethod;

  /**
   * Sets image virtual pixel method.
   *
   * @param method
   */
  setVirtualPixelMethod(method: VirtualPixelMethod): void;

  /**
   * Returns image default color interpolation method.
   */
  getInterpolationMethod(): InterpolationMethod;

  /**
   * Sets image default color interpolation method.
   *
   * @param method
   */
  setInterpolationMethod(method: InterpolationMethod): void;

  /**
   * Returns image quantum range.
   */
  getQuantumRange(): number;

  /**
   * Returns color at given image coordinates, considering virtual viewport and virtual pixel method.
   *
   * @param x
   * @param y
   */
  getPixelColor(x: number, y: number): Color;

  /**
   * Sets pixel color at given image coordinates.
   *
   * @param x
   * @param y
   * @param color
   */
  setPixelColor(x: number, y: number, color: Color): void;

  /**
   * Returns average color of whole image.
   */
  getAverageColor(): Color;

  /**
   * Returns new blank image with given virtual viewport.
   *
   * @param viewport
   */
  getBlank(viewport: Viewport): Promise<ImageAdapter<ResourceType>>;

  /**
   * Returns interpolated pixel color at given coordinates, considering virtual viewport and virtual pixel method.
   *
   * @param x
   * @param y
   * @param interpolationMethod
   */
  getInterpolatedPixelColor(
    x: number,
    y: number,
    interpolationMethod?: InterpolationMethod
  ): Color;

  /**
   * Scales image and its virtual viewport.
   *
   * @param scale
   */
  scale(scale: number): Promise<ImageAdapter<ResourceType>>;

  /**
   * Returns underlying image resource.
   */
  getResource(): Promise<ResourceType>;

  /**
   * Method called after distortion process to synchronize distorted image data with underlying image resource if needed.
   */
  commit(): Promise<ImageAdapter<ResourceType>>;
}

/**
 * Checks if passed object implements ImageAdapter interface.
 *
 * @param obj
 */
export function isImageAdapter(obj: unknown): obj is ImageAdapter<unknown> {
  if (typeof obj !== "object" || obj === null) {
    return false;
  }
  const numberProps: (keyof Partial<ImageAdapter<unknown>>)[] = [
    "width",
    "height",
  ];
  const methods: (keyof Partial<ImageAdapter<unknown>>)[] = [
    "getViewport",
    "setViewport",
    "getBackgroundColor",
    "setBackgroundColor",
    "getVirtualPixelMethod",
    "setVirtualPixelMethod",
    "getInterpolationMethod",
    "setInterpolationMethod",
    "getQuantumRange",
    "getPixelColor",
    "setPixelColor",
    "getAverageColor",
    "getBlank",
    "getInterpolatedPixelColor",
    "scale",
    "getResource",
    "commit",
  ];
  return (
    numberProps.every(
      (prop) =>
        typeof (obj as Partial<ImageAdapter<unknown>>)[prop] === "number"
    ) &&
    methods.every(
      (method) =>
        typeof (obj as Partial<ImageAdapter<unknown>>)[method] === "function"
    )
  );
}
