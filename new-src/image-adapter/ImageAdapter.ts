import type { Color } from "../Color";
import { Viewport } from "./Viewport";
import { VirtualPixelMethod } from "./VirtualPixelMethod";
import { InterpolationMethod } from "./InterpolationMethod";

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
