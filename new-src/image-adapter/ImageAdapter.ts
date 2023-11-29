import type { Color } from "../types";
import type { InterpolationMethod } from "./InterpolationMethod";
import type { Viewport } from "./Viewport";
import type { VirtualPixelMethod } from "./VirtualPixelMethod";

export interface ImageAdapter<ResourceType> {
  readonly width: number;

  readonly height: number;

  getViewport(): Viewport;

  setViewport(viewport: Viewport): void;

  getBackgroundColor(): Color;

  setBackgroundColor(color: Color): void;

  getVirtualPixelMethod(): VirtualPixelMethod;

  setVirtualPixelMethod(method: VirtualPixelMethod): void;

  getInterpolationMethod(): InterpolationMethod;

  setInterpolationMethod(method: InterpolationMethod): void;

  getQuantumRange(): number;

  getPixelColor(x: number, y: number): Color;

  setPixelColor(x: number, y: number, color: Color): void;

  getAverageColor(): Color;

  getBlank(viewport: Viewport): Promise<ImageAdapter<ResourceType>>;

  getInterpolatedPixelColor(
    x: number,
    y: number,
    interpolationMethod?: InterpolationMethod
  ): Color;

  scale(scale: number): Promise<ImageAdapter<ResourceType>>;

  getResource(): Promise<ResourceType>;

  commit(): Promise<ImageAdapter<ResourceType>>;
}

/**
 * Type guard for ImageAdapter.
 *
 * @param obj
 * @public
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
