import { Shepards } from "../../pixel-mapper";
import {
  ALWAYS_VALID,
  defineFixedLayoutSnippet,
  IDENTITY_DERIVATIVES,
} from "./fixedLayout";

/**
 * Shepards mapper: [count, power / 2, then per control point its
 * destination x, y and displacement u - x, v - y]. Always valid. Weights
 * are 1 within distance 1 of a point, else 1 / d^power, as
 * Shepards.reverseMap(); the distance is tested before pow(), which is
 * undefined for 0 in WGSL.
 *
 * One invocation loops over every control point, so the cost grows with
 * output pixels × points: the cost of a pixel is its number of points (see
 * MapperProgram.pixelCost()), and dispatches are split by it.
 * @internal
 */
export const shepardsSnippet = defineFixedLayoutSnippet(
  Shepards,
  "shepards",
  /* wgsl */ `
fn lens_reverse_map(p: vec2f) -> vec2f {
  let count = u32(lens_coeffs[0]);
  let c0 = lens_coeffs[1];
  var s = vec2f(0.0);
  var denominator = 0.0;
  for (var k = 0u; k < count; k++) {
    let i = 2u + k * 4u;
    let d = p - vec2f(lens_coeffs[i], lens_coeffs[i + 1u]);
    let d2 = dot(d, d);
    var weight = 1.0;
    if (d2 >= 1.0) {
      weight = 1.0 / select(pow(d2, c0), d2, c0 == 1.0);
    }
    s += vec2f(lens_coeffs[i + 2u], lens_coeffs[i + 3u]) * weight;
    denominator += weight;
  }
  // make it a relative displacement
  return s / denominator + p;
}
${IDENTITY_DERIVATIVES}${ALWAYS_VALID}`,
  (mapper) => {
    const points = mapper.controlPoints;
    const coefficients = [points.length / 4, mapper.power / 2];
    for (let k = 0; k < points.length; k += 4) {
      const x = points[k + 2];
      const y = points[k + 3];
      coefficients.push(x, y, points[k] - x, points[k + 1] - y);
    }
    return coefficients;
  },
  (coefficients) => coefficients[0]
);
