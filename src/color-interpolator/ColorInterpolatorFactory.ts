import type { InterpolationMethod } from "../image-adapter";
import type { ColorInterpolator } from "./ColorInterpolator";

export interface ColorInterpolatorFactory {
  create(method: InterpolationMethod): ColorInterpolator;
}
