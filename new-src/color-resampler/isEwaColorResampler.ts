import type { EwaColorResampler } from "./EwaColorResampler";
import { isColorResampler } from "./isColorResampler";

export function isEwaColorResampler(
  candidate: unknown
): candidate is EwaColorResampler {
  return (
    isColorResampler(candidate) &&
    typeof (candidate as Partial<EwaColorResampler>).getWeightLookupTable ===
      "function"
  );
}
