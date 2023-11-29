import type { ColorResampler } from "./ColorResampler";

export function isColorResampler(
  candidate: unknown
): candidate is ColorResampler {
  type C = Partial<ColorResampler>;
  return (
    typeof candidate === "object" &&
    candidate !== null &&
    typeof (candidate as C).getResampledColor === "function" &&
    typeof (candidate as C).setScaling === "function" &&
    typeof (candidate as C).getScaling === "function"
  );
}
