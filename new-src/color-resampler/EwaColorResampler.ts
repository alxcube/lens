import type { ColorResampler } from "./ColorResampler";

export interface EwaColorResampler extends ColorResampler {
  getWeightLookupTable(): number[];
}
