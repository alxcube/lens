import type { ImageAdapter } from "../image-adapter";
import type { Color } from "../types";
import type { ColorInterpolator } from "./ColorInterpolator";

export class IntegerInterpolator implements ColorInterpolator {
  interpolate(image: ImageAdapter<unknown>, x: number, y: number): Color {
    return image.getPixelColor(Math.floor(x), Math.floor(y));
  }
}
