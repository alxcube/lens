import { Affine, type ReversePixelMapper } from "../../pixel-mapper";
import type { MapperSnippet } from "./WgslSnippet";

/**
 * Affine mapper (also produced by the AffineProjection, ScaleRotateTranslate
 * and RigidAffine factories): coefficients are the reverse matrix
 * [sx, rx, tx, ry, sy, ty]. Always valid.
 * @internal
 */
export const affineSnippet: MapperSnippet = {
  key: "affine",
  // Exact class match: a subclass may override reverseMap().
  supports: (mapper: ReversePixelMapper) => mapper.constructor === Affine,
  coefficients: (mapper: ReversePixelMapper) => (mapper as Affine).matrix,
  code: /* wgsl */ `
fn lens_reverse_map(p: vec2f) -> vec2f {
  return vec2f(
    lens_coeffs[0] * p.x + lens_coeffs[1] * p.y + lens_coeffs[2],
    lens_coeffs[3] * p.x + lens_coeffs[4] * p.y + lens_coeffs[5]
  );
}

fn lens_validity(p: vec2f, scaling: f32) -> f32 {
  return 1.0;
}
`,
};
