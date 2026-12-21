import { Affine } from "../../pixel-mapper";
import { ALWAYS_VALID, defineFixedLayoutSnippet } from "./fixedLayout";

/**
 * Affine mapper (also produced by the AffineProjection, ScaleRotateTranslate
 * and RigidAffine factories): coefficients are the reverse matrix
 * [sx, rx, tx, ry, sy, ty]. Always valid. Constant partial derivatives
 * (Affine.getPartialDerivatives()).
 * @internal
 */
export const affineSnippet = defineFixedLayoutSnippet(
  Affine,
  "affine",
  /* wgsl */ `
fn lens_reverse_map(p: vec2f) -> vec2f {
  return vec2f(
    lens_coeffs[0] * p.x + lens_coeffs[1] * p.y + lens_coeffs[2],
    lens_coeffs[3] * p.x + lens_coeffs[4] * p.y + lens_coeffs[5]
  );
}

fn lens_partial_derivatives(p: vec2f) -> vec4f {
  return vec4f(lens_coeffs[0], lens_coeffs[1], lens_coeffs[3], lens_coeffs[4]);
}
${ALWAYS_VALID}`,
  (mapper) => mapper.matrix.slice()
);
