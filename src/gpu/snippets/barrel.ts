import { Barrel } from "../../pixel-mapper";
import { ALWAYS_VALID, defineFixedLayoutSnippet } from "./fixedLayout";

/**
 * Barrel mapper (also from BarrelInverse): coefficients A..D per axis, the
 * centre, and 1 for the inverse form. Always valid.
 * @internal
 */
export const barrelSnippet = defineFixedLayoutSnippet(
  Barrel,
  "barrel",
  /* wgsl */ `
fn lens_reverse_map(p: vec2f) -> vec2f {
  let centre = vec2f(lens_coeffs[8], lens_coeffs[9]);
  let d = p - centre;
  let r = length(d);
  if (r > LENS_MAGICK_EPSILON) {
    var f = vec2f(
      ((lens_coeffs[0] * r + lens_coeffs[1]) * r + lens_coeffs[2]) * r + lens_coeffs[3],
      ((lens_coeffs[4] * r + lens_coeffs[5]) * r + lens_coeffs[6]) * r + lens_coeffs[7]
    );
    if (lens_coeffs[10] != 0.0) {
      f = vec2f(lens_perceptible_reciprocal(f.x), lens_perceptible_reciprocal(f.y));
    }
    return d * f + centre;
  }
  // The source and destination pixels match when r == 0.
  return p;
}
${ALWAYS_VALID}`,
  (mapper) => [...mapper.coeffs, mapper.inverse ? 1 : 0]
);
