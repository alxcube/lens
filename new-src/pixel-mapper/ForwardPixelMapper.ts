import type { Point } from "../types";

export interface ForwardPixelMapper {
  forwardMap(x: number, y: number): Point;
}
