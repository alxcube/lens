import { Cylinder2Plane, Plane2Cylinder } from "../../pixel-mapper";
import { ALWAYS_VALID, defineFixedLayoutSnippet } from "./fixedLayout";

/**
 * Cylinder2Plane mapper: [c4, c1, c2, c5, c3]. Always valid. cos(atan(x'))
 * is computed as 1 / sqrt(1 + x'²), the same value without a second
 * trigonometric function.
 * @internal
 */
export const cylinder2PlaneSnippet = defineFixedLayoutSnippet(
  Cylinder2Plane,
  "cylinder2plane",
  /* wgsl */ `
fn lens_reverse_map(p: vec2f) -> vec2f {
  let dx = (p.x - lens_coeffs[0]) / lens_coeffs[1];
  let ax = lens_atan(dx);
  let cx = inverseSqrt(1.0 + dx * dx);
  return vec2f(
    lens_coeffs[1] * ax + lens_coeffs[2],
    (p.y - lens_coeffs[3]) * cx + lens_coeffs[4]
  );
}

// Cylinder2Plane.getPartialDerivatives().
fn lens_partial_derivatives(p: vec2f) -> vec4f {
  let dx = (p.x - lens_coeffs[0]) / lens_coeffs[1];
  let cx2 = 1.0 / (1.0 + dx * dx);
  let cx = sqrt(cx2);
  let sy = (p.y - lens_coeffs[3]) * cx;
  return vec4f(cx2, 0.0, (-dx * sy * cx2) / lens_coeffs[1], cx);
}
${ALWAYS_VALID}`,
  (mapper) => [mapper.c4, mapper.c1, mapper.c2, mapper.c5, mapper.c3]
);

/**
 * Plane2Cylinder mapper: [c4, c1, c2, c5, c3, horizon]. Validity fades to 0
 * over one output pixel at the horizon of the infinite plane, as
 * Plane2Cylinder.getValidity().
 * @internal
 */
export const plane2CylinderSnippet = defineFixedLayoutSnippet(
  Plane2Cylinder,
  "plane2cylinder",
  /* wgsl */ `
fn lens_reverse_map(p: vec2f) -> vec2f {
  let dx = (p.x - lens_coeffs[0]) / lens_coeffs[1];
  let sc = lens_sincos(dx);
  let cx = lens_perceptible_reciprocal(sc.y);
  return vec2f(
    lens_coeffs[1] * sc.x * cx + lens_coeffs[2],
    (p.y - lens_coeffs[3]) * cx + lens_coeffs[4]
  );
}

// Plane2Cylinder.getPartialDerivatives().
fn lens_partial_derivatives(p: vec2f) -> vec4f {
  let cx = lens_perceptible_reciprocal(lens_sincos((p.x - lens_coeffs[0]) / lens_coeffs[1]).y);
  let sy = (p.y - lens_coeffs[3]) * cx;
  return vec4f(cx * cx, 0.0, (sy * cx) / lens_coeffs[1], cx);
}

fn lens_validity(p: vec2f, scaling: f32) -> f32 {
  return (lens_coeffs[5] - abs(p.x - lens_coeffs[0])) / scaling + 0.5;
}
`,
  (mapper) => [
    mapper.c4,
    mapper.c1,
    mapper.c2,
    mapper.c5,
    mapper.c3,
    mapper["horizon"],
  ]
);
