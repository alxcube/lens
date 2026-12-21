import { Perspective } from "../../pixel-mapper";
import { defineFixedLayoutSnippet } from "./fixedLayout";

/**
 * Perspective mapper (also from PerspectiveProjection): the reverse matrix
 * [c0..c7], the denominator sign, and 1 if |c6| > |c7| (which coefficient
 * sets the horizon band; decided in f64 on CPU). Validity is 0 beyond the
 * horizon, with the one output pixel wide anti-aliased band of
 * Perspective.getValidity().
 * @internal
 */
export const perspectiveSnippet = defineFixedLayoutSnippet(
  Perspective,
  "perspective",
  /* wgsl */ `
fn lens_perspective_r(p: vec2f) -> f32 {
  return lens_coeffs[6] * p.x + lens_coeffs[7] * p.y + 1.0;
}

fn lens_reverse_map(p: vec2f) -> vec2f {
  let r = lens_perspective_r(p);
  return vec2f(
    lens_coeffs[0] * p.x + lens_coeffs[1] * p.y + lens_coeffs[2],
    lens_coeffs[3] * p.x + lens_coeffs[4] * p.y + lens_coeffs[5]
  ) / r;
}

// Perspective.getPartialDerivatives().
fn lens_partial_derivatives(p: vec2f) -> vec4f {
  let P = lens_coeffs[0] * p.x + lens_coeffs[1] * p.y + lens_coeffs[2];
  let Q = lens_coeffs[3] * p.x + lens_coeffs[4] * p.y + lens_coeffs[5];
  let r = lens_perspective_r(p);
  let scale = 1.0 / (r * r);
  return vec4f(
    r * lens_coeffs[0] - P * lens_coeffs[6],
    r * lens_coeffs[1] - P * lens_coeffs[7],
    r * lens_coeffs[3] - Q * lens_coeffs[6],
    r * lens_coeffs[4] - Q * lens_coeffs[7]
  ) * scale;
}

fn lens_validity(p: vec2f, scaling: f32) -> f32 {
  let r = lens_perspective_r(p);
  let denominator = lens_coeffs[8];
  var validity = select(1.0, 0.0, r * denominator < 0.0);
  let absR = abs(r) * 2.0;
  let c = select(lens_coeffs[7], lens_coeffs[6], lens_coeffs[9] > 0.0);
  if (absR < abs(c) * scaling) {
    validity = 0.5 - (denominator * r) / (c * scaling);
  }
  return validity;
}
`,
  (mapper) => [
    ...mapper.matrix,
    mapper.denominator,
    Math.abs(mapper.matrix[6]) > Math.abs(mapper.matrix[7]) ? 1 : 0,
  ]
);
