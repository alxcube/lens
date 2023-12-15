import type { ImageAdapter } from "../image-adapter";
import type { Color } from "../types";
import type { ColorInterpolator } from "./ColorInterpolator";

export class BackgroundInterpolator implements ColorInterpolator {
  interpolate(image: ImageAdapter<unknown>): Color {
    return image.getBackgroundColor();
  }
}
