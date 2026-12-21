import { M_2PI } from "../../constants";
import { Arc } from "../../pixel-mapper";
import { ALWAYS_VALID, defineFixedLayoutSnippet } from "./fixedLayout";

/**
 * Arc mapper: [c0, 1 / 2π, angle to width, u offset, c2, radius to height,
 * v offset, angle to width / 2π, twice the source width (partial
 * derivatives)]. Always valid. The angle wraps as in Arc.reverseMap()
 * (`u -= Math.round(u)`, rounding halves up).
 * @internal
 */
export const arcSnippet = defineFixedLayoutSnippet(
  Arc,
  "arc",
  /* wgsl */ `
fn lens_reverse_map(p: vec2f) -> vec2f {
  var u = (lens_atan2(p.y, p.x) - lens_coeffs[0]) * lens_coeffs[1];
  u -= floor(u + 0.5);
  let v = length(p);
  return vec2f(
    u * lens_coeffs[2] + lens_coeffs[3],
    (lens_coeffs[4] - v) * lens_coeffs[5] + lens_coeffs[6]
  );
}

// Arc.getPartialDerivatives(): the angle and radius unit vectors give an
// axis-aligned ellipse.
fn lens_partial_derivatives(p: vec2f) -> vec4f {
  let v = length(p);
  if (v > LENS_MAGICK_EPSILON) {
    return vec4f(lens_coeffs[7] / v, 0.0, 0.0, lens_coeffs[5]);
  }
  return vec4f(lens_coeffs[8], 0.0, 0.0, lens_coeffs[5]);
}
${ALWAYS_VALID}`,
  (mapper) => {
    const viewport = mapper["viewport"];
    return [
      mapper.c0,
      1 / M_2PI,
      mapper["angleToWidth"],
      mapper.c4 + viewport.x1 + 0.5,
      mapper.c2,
      mapper["radiusToHeight"],
      viewport.y1,
      mapper["angleToWidth"] / M_2PI,
      mapper["viewportWidthX2"],
    ];
  }
);
