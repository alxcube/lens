import type { ReversePixelMapper } from "./ReversePixelMapper";

export type PartialDerivatives = [number, number, number, number];

export interface EwaReversePixelMapper extends ReversePixelMapper {
  readonly isConstantPartialDerivatives: boolean;
  getPartialDerivatives(x: number, y: number): PartialDerivatives;
}
