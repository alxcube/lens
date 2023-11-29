import type { Point } from "../Point";

export interface ForwardPixelMapper {
  forwardMap(x: number, y: number): Point;
}
