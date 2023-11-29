import type { Point } from "../Point";

export interface ReversePixelMapper {
  reverseMap(x: number, y: number): Point;

  getValidity(x: number, y: number, scaling?: number): number;
}
