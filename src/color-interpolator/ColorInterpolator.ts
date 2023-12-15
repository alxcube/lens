import type { ImageAdapter } from "../image-adapter";
import type { Color } from "../types";

export interface ColorInterpolator {
  interpolate(image: ImageAdapter<unknown>, x: number, y: number): Color;
}
