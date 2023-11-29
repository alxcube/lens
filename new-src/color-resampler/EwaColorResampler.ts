import type { ColorResampler } from "./ColorResampler";
import { isColorResampler } from "./ColorResampler";

export interface EwaColorResampler extends ColorResampler {
  getWeightLookupTable(): number[];
}

export function isEwaColorResampler(
  candidate: unknown
): candidate is EwaColorResampler {
  return (
    isColorResampler(candidate) &&
    typeof (candidate as Partial<EwaColorResampler>).getWeightLookupTable ===
      "function"
  );
}
