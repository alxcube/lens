import { M_2PI } from "../../constants";
import { DePolar, Polar } from "../../pixel-mapper";
import {
  ALWAYS_VALID,
  defineFixedLayoutSnippet,
  IDENTITY_DERIVATIVES,
} from "./fixedLayout";

/**
 * Polar mapper: [c2, c3, centre angle, 1 / 2π, 2π·c6, source centre x, c1,
 * c7, source y, c6 / 2π, centre du (partial derivatives)]. Always valid. The angle wraps as in Polar.reverseMap().
 * @internal
 */
export const polarSnippet = defineFixedLayoutSnippet(
  Polar,
  "polar",
  /* wgsl */ `
fn lens_reverse_map(p: vec2f) -> vec2f {
  let d = p - vec2f(lens_coeffs[0], lens_coeffs[1]);
  var u = (lens_atan2(d.x, d.y) - lens_coeffs[2]) * lens_coeffs[3];
  u -= floor(u + 0.5);
  let v = length(d);
  return vec2f(
    u * lens_coeffs[4] + lens_coeffs[5],
    (v - lens_coeffs[6]) * lens_coeffs[7] + lens_coeffs[8]
  );
}

// Polar.getPartialDerivatives().
fn lens_partial_derivatives(p: vec2f) -> vec4f {
  let r = length(p - vec2f(lens_coeffs[0], lens_coeffs[1]));
  if (r > LENS_MAGICK_EPSILON) {
    return vec4f(lens_coeffs[9] / r, 0.0, 0.0, lens_coeffs[7]);
  }
  return vec4f(lens_coeffs[10], 0.0, 0.0, lens_coeffs[7]);
}
${ALWAYS_VALID}`,
  (mapper) => [
    mapper.c2,
    mapper.c3,
    mapper["centreAngle"],
    1 / M_2PI,
    // u * 2π * c6, folded.
    M_2PI * mapper.c6,
    mapper["sourceCentreX"],
    mapper.c1,
    mapper.c7,
    mapper["sourceY"],
    mapper["c6Over2Pi"],
    // Changed by best fit: read when processing.
    mapper["centreDu"],
  ]
);

/**
 * DePolar mapper: [output x, output y, c6, c4, c7, c1, c2, c3]. Always
 * valid.
 * @internal
 */
export const dePolarSnippet = defineFixedLayoutSnippet(
  DePolar,
  "depolar",
  /* wgsl */ `
fn lens_reverse_map(p: vec2f) -> vec2f {
  let a = (p.x - lens_coeffs[0]) * lens_coeffs[2] + lens_coeffs[3];
  let r = (p.y - lens_coeffs[1]) * lens_coeffs[4] + lens_coeffs[5];
  let sc = lens_sincos(a);
  return vec2f(r * sc.x + lens_coeffs[6], r * sc.y + lens_coeffs[7]);
}
${IDENTITY_DERIVATIVES}${ALWAYS_VALID}`,
  (mapper) => [
    mapper["outputX"],
    mapper["outputY"],
    mapper.c6,
    mapper.c4,
    mapper.c7,
    mapper.c1,
    mapper.c2,
    mapper.c3,
  ]
);
