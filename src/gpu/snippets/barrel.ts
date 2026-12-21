import { Barrel } from "../../pixel-mapper";
import { ALWAYS_VALID, defineFixedLayoutSnippet } from "./fixedLayout";

/**
 * Barrel mapper (also from BarrelInverse): coefficients A..D per axis, the
 * centre, 1 for the inverse form, then the derivative coefficients 3·A, 2·B
 * per axis and the derivatives at the centre. Always valid.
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

// Barrel.getPartialDerivatives().
fn lens_partial_derivatives(p: vec2f) -> vec4f {
  let d = p - vec2f(lens_coeffs[8], lens_coeffs[9]);
  let r = length(d);
  if (r > LENS_MAGICK_EPSILON) {
    var f = vec2f(
      ((lens_coeffs[0] * r + lens_coeffs[1]) * r + lens_coeffs[2]) * r + lens_coeffs[3],
      ((lens_coeffs[4] * r + lens_coeffs[5]) * r + lens_coeffs[6]) * r + lens_coeffs[7]
    );
    var g = vec2f(
      ((lens_coeffs[11] * r + lens_coeffs[12]) * r + lens_coeffs[2]) / r,
      ((lens_coeffs[13] * r + lens_coeffs[14]) * r + lens_coeffs[6]) / r
    );
    // adjust functions and scaling for 'inverse' form
    if (lens_coeffs[10] != 0.0) {
      f = vec2f(lens_perceptible_reciprocal(f.x), lens_perceptible_reciprocal(f.y));
      g *= -f * f;
    }
    let dxdy = d.x * d.y;
    return vec4f(g.x * d.x * d.x + f.x, g.x * dxdy, g.y * dxdy, g.y * d.y * d.y + f.y);
  }
  // Special handling to avoid divide by zero when r == 0
  return vec4f(lens_coeffs[15], 0.0, 0.0, lens_coeffs[16]);
}
${ALWAYS_VALID}`,
  (mapper) => [
    ...mapper.coeffs,
    mapper.inverse ? 1 : 0,
    mapper["c0x3"],
    mapper["c1x2"],
    mapper["c4x3"],
    mapper["c5x2"],
    mapper["centreFx"],
    mapper["centreFy"],
  ]
);
