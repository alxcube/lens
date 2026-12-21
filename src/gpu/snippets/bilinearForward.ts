import { BilinearForward } from "../../pixel-mapper";
import { defineFixedLayoutSnippet, IDENTITY_DERIVATIVES } from "./fixedLayout";

/**
 * BilinearForward mapper: coefficients c0..c9 (c8, c9 precomputed in f64)
 * and 1 if the mapping is quadratic. Invalid (matte) where the quadratic has
 * no real root or a denominator vanishes, as BilinearForward.solve().
 *
 * The root (-b + sqrt(b² - 2·c9·c)) / c9 is computed as -2c / (b + sqrt(…))
 * when b ≥ 0, the same value without the cancellation that makes the
 * textbook form lose most f32 digits when c9 is small.
 * @internal
 */
export const bilinearForwardSnippet = defineFixedLayoutSnippet(
  BilinearForward,
  "bilinear-forward",
  /* wgsl */ `
// Source coordinates (xy) and validity (z).
fn lens_bilinear_solve(p: vec2f) -> vec3f {
  var s = p;
  let dx = p.x - lens_coeffs[3];
  let dy = p.y - lens_coeffs[7];
  let b = lens_coeffs[6] * dx - lens_coeffs[2] * dy + lens_coeffs[8];
  let c = lens_coeffs[4] * dx - lens_coeffs[0] * dy;
  let c9 = lens_coeffs[9];
  if (lens_coeffs[10] == 0.0) {
    if (abs(b) < LENS_MAGICK_EPSILON) {
      return vec3f(s, 0.0);
    }
    s.y = -c / b;
  } else {
    let d = b * b - 2.0 * c9 * c;
    if (d < 0.0) {
      return vec3f(s, 0.0);
    }
    let root = sqrt(d);
    if (b >= 0.0) {
      s.y = -2.0 * c / (b + root);
    } else {
      s.y = (-b + root) / c9;
    }
  }
  let denom = lens_coeffs[0] + lens_coeffs[2] * s.y;
  if (abs(denom) < LENS_MAGICK_EPSILON) {
    return vec3f(s, 0.0);
  }
  s.x = (dx - lens_coeffs[1] * s.y) / denom;
  return vec3f(s, 1.0);
}

${IDENTITY_DERIVATIVES}
fn lens_reverse_map(p: vec2f) -> vec2f {
  return lens_bilinear_solve(p).xy;
}

fn lens_validity(p: vec2f, scaling: f32) -> f32 {
  return lens_bilinear_solve(p).z;
}
`,
  (mapper) => [...mapper.coeffs, mapper["isQuadratic"] ? 1 : 0]
);
