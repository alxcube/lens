import type { Point } from "../types";
import type { DistortionProcessor } from "./DistortionProcessor";

export interface DistortionProcessorFactoryOptions {
  repage?: boolean | Point;
  outputScaling?: number;
  asyncTimeout?: number;
}

export interface DistortionProcessorFactory {
  create(options?: DistortionProcessorFactoryOptions): DistortionProcessor;
}
