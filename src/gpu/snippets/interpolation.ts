import { InterpolationMethod } from "../../color-interpolator";
import type { WgslSnippet } from "./WgslSnippet";

/*
 * Ports of the point-resampler interpolators (src/color-interpolator). Colors
 * are in quantum units (see composeShader()); results are rounded with
 * lens_to_quantum() wherever the CPU interpolator rounds (toQuantum(),
 * Math.round()), and returned as read where it returns a pixel unchanged.
 */

/**
 * Nearest neighbour (NearestInterpolator): the pixel at
 * (floor(x + 0.5), floor(y + 0.5)).
 * @internal
 */
export const nearestSnippet: WgslSnippet = {
  key: "nearest",
  code: /* wgsl */ `
fn lens_interpolate(x: f32, y: f32) -> vec4f {
  return lens_pixel(floor(x + 0.5), floor(y + 0.5));
}
`,
};

/**
 * Integer (IntegerInterpolator): the pixel at (floor(x), floor(y)).
 * @internal
 */
export const integerSnippet: WgslSnippet = {
  key: "integer",
  code: /* wgsl */ `
fn lens_interpolate(x: f32, y: f32) -> vec4f {
  return lens_pixel(floor(x), floor(y));
}
`,
};

/**
 * Background (BackgroundInterpolator): the source's background color.
 * @internal
 */
export const backgroundInterpolationSnippet: WgslSnippet = {
  key: "background",
  code: /* wgsl */ `
fn lens_interpolate(x: f32, y: f32) -> vec4f {
  return lens_params.background;
}
`,
};

/**
 * Average of the n × n neighbourhood (AverageInterpolator): not alpha
 * weighted, rounded. Summed in integer half-quantum units (exact for 8-bit
 * pixels and Gray's 127.5), so rounding halves up matches Math.round().
 *
 * @param n Neighbours per dimension.
 * @param start WGSL expression of the first column / row index, of `x` / `y`.
 */
function averageSnippet(n: 2 | 3 | 4, start: string): WgslSnippet {
  return {
    key: `average${n * n}`,
    code: averageCode("lens_interpolate", n, start),
  };
}

/**
 * WGSL function averaging the n × n neighbourhood (see averageSnippet()).
 *
 * @internal
 * @param name Function name.
 * @param n Neighbours per dimension.
 * @param start WGSL expression of the first column / row index, of `x` / `y`.
 */
export function averageCode(name: string, n: 2 | 3 | 4, start: string): string {
  const count = n * n;
  return /* wgsl */ `
fn ${name}(x: f32, y: f32) -> vec4f {
  let x0 = ${start.replace(/\$/g, "x")};
  let y0 = ${start.replace(/\$/g, "y")};
  var sum = vec4i(0);
  for (var j = 0; j < ${n}; j++) {
    for (var i = 0; i < ${n}; i++) {
      sum += vec4i(round(2.0 * lens_pixel(x0 + f32(i), y0 + f32(j))));
    }
  }
  // Math.round(sum / count) = floor((2 * sum + count) / (2 * count)).
  return vec4f((sum + ${count}) / ${2 * count});
}
`;
}

/**
 * Average of the 2x2 neighbourhood at (floor(x), floor(y)).
 * @internal
 */
export const average4Snippet = averageSnippet(2, "floor($)");

/**
 * Average of the 3x3 neighbourhood centred at the nearest pixel.
 * @internal
 */
export const average9Snippet = averageSnippet(3, "floor($ + 0.5) - 1.0");

/**
 * Average of the 4x4 neighbourhood at (floor(x) - 1, floor(y) - 1).
 * @internal
 */
export const average16Snippet = averageSnippet(4, "floor($) - 1.0");

/**
 * Bilinear (BilinearInterpolator, ImageMagick BilinearInterpolatePixel):
 * color channels weighted by alpha, alpha interpolated linearly.
 * @internal
 */
export const bilinearSnippet: WgslSnippet = {
  key: "bilinear",
  code: /* wgsl */ `
fn lens_interpolate(x: f32, y: f32) -> vec4f {
  let x0 = floor(x);
  let y0 = floor(y);
  let p0 = lens_pixel(x0, y0);
  let p1 = lens_pixel(x0 + 1.0, y0);
  let p2 = lens_pixel(x0, y0 + 1.0);
  let p3 = lens_pixel(x0 + 1.0, y0 + 1.0);
  let w0 = lens_alpha_weight(p0);
  let w1 = lens_alpha_weight(p1);
  let w2 = lens_alpha_weight(p2);
  let w3 = lens_alpha_weight(p3);
  let dx = x - x0;
  let dy = y - y0;
  let ex = 1.0 - dx;
  let ey = 1.0 - dy;

  var gamma = ey * (ex * w0 + dx * w1) + dy * (ex * w2 + dx * w3);
  gamma = lens_perceptible_reciprocal(gamma);
  let rgb = gamma * (
    ey * (ex * w0 * p0.rgb + dx * w1 * p1.rgb) +
    dy * (ex * w2 * p2.rgb + dx * w3 * p3.rgb)
  );

  let alphaGamma = lens_perceptible_reciprocal(
    ey * (ex + dx) + dy * (ex + dx)
  );
  let alpha = alphaGamma * (
    ey * (ex * p0.a + dx * p1.a) + dy * (ex * p2.a + dx * p3.a)
  );
  return lens_to_quantum(vec4f(rgb, alpha));
}
`,
};

/**
 * Blend (BlendInterpolator, ImageMagick BlendInterpolatePixel): per axis, a
 * fraction below 0.25 takes the first pixel, 0.75 and above the second one,
 * in between both equally. Color channels weighted by alpha.
 * @internal
 */
export const blendSnippet: WgslSnippet = {
  key: "blend",
  code: /* wgsl */ `
fn lens_interpolate(x: f32, y: f32) -> vec4f {
  let x0 = floor(x);
  let y0 = floor(y);
  let p0 = lens_pixel(x0, y0);
  let p1 = lens_pixel(x0 + 1.0, y0);
  let p2 = lens_pixel(x0, y0 + 1.0);
  let p3 = lens_pixel(x0 + 1.0, y0 + 1.0);
  // Alpha weight, weighted color, raw alpha per column (top row after the
  // vertical step).
  var w0 = lens_alpha_weight(p0);
  var w1 = lens_alpha_weight(p1);
  let w2 = lens_alpha_weight(p2);
  let w3 = lens_alpha_weight(p3);
  var c0 = vec4f(w0 * p0.rgb, p0.a);
  var c1 = vec4f(w1 * p1.rgb, p1.a);
  let c2 = vec4f(w2 * p2.rgb, p2.a);
  let c3 = vec4f(w3 * p3.rgb, p3.a);
  var gamma = 1.0; // number of pixels blended together
  let dy = y - y0;
  if (dy >= 0.75) {
    // take bottom pixels
    w0 = w2;
    w1 = w3;
    c0 = c2;
    c1 = c3;
  } else if (dy > 0.25) {
    gamma = 2.0; // blend both pixels in column
    w0 += w2;
    w1 += w3;
    c0 += c2;
    c1 += c3;
  }
  let dx = x - x0;
  if (dx >= 0.75) {
    w0 = w1;
    c0 = c1;
  } else if (dx > 0.25) {
    gamma *= 2.0; // blend both rows
    w0 += w1;
    c0 += c1;
  }
  let alphaGamma = lens_perceptible_reciprocal(w0);
  // Divide colors by the sum of alpha, alpha by the number of pixels.
  return lens_to_quantum(vec4f(alphaGamma * c0.rgb, c0.a / gamma));
}
`,
};

/**
 * Bicubic interpolation of the 4x4 neighbourhood (bicubicInterpolate()):
 * colors weighted by alpha and normalised by the weighted alpha sum, alpha
 * not normalised.
 *
 * @param key
 * @param weights WGSL body of `fn lens_cubic_weights(x: f32) -> vec4f`.
 */
function bicubicSnippet(key: string, weights: string): WgslSnippet {
  return {
    key,
    code: /* wgsl */ `
fn lens_cubic_weights(x: f32) -> vec4f {${weights}}

fn lens_interpolate(x: f32, y: f32) -> vec4f {
  let x0 = floor(x);
  let y0 = floor(y);
  let cx = lens_cubic_weights(x - x0);
  let cy = lens_cubic_weights(y - y0);
  // BicubicSum(): rows of 4, weighted by cx, then by cy.
  var weightSum = 0.0;
  var sum = vec4f(0.0);
  for (var j = 0; j < 4; j++) {
    var rowWeight = 0.0;
    var row = vec4f(0.0);
    for (var i = 0; i < 4; i++) {
      let p = lens_pixel(x0 + f32(i - 1), y0 + f32(j - 1));
      let w = lens_alpha_weight(p);
      rowWeight += cx[i] * w;
      row += cx[i] * vec4f(w * p.rgb, p.a);
    }
    weightSum += cy[j] * rowWeight;
    sum += cy[j] * row;
  }
  let gamma = lens_perceptible_reciprocal(weightSum);
  return lens_to_quantum(vec4f(gamma * sum.rgb, sum.a));
}
`,
  };
}

/**
 * Catmull-Rom (CatromInterpolator, catromWeights()).
 * @internal
 */
export const catromSnippet = bicubicSnippet(
  "catrom",
  /* wgsl */ `
  let alpha = 1.0 - x;
  let beta = -0.5 * x * alpha;
  let w0 = alpha * beta;
  let w3 = x * beta;
  let gamma = w3 - w0;
  return vec4f(w0, alpha - w0 + gamma, x - w3 - gamma, w3);
`
);

/**
 * Cubic B-spline (SplineInterpolator, splineWeights()).
 * @internal
 */
export const splineSnippet = bicubicSnippet(
  "spline",
  /* wgsl */ `
  let alpha = 1.0 - x;
  let w3 = (1.0 / 6.0) * x * x * x;
  let w0 = (1.0 / 6.0) * alpha * alpha * alpha;
  let beta = w3 - w0;
  return vec4f(w0, alpha - w0 + beta, x - w3 - beta, w3);
`
);

/**
 * Triangular mesh (MeshInterpolator, ImageMagick MeshInterpolatePixel): the
 * square is split along the diagonal whose corners have the closer luma.
 * Luma is compared exactly, in integers (Rec. 709 coefficients times 10^6
 * on half-quantum values), so the f32 shader picks the same triangle as the
 * f64 CPU code.
 * @internal
 */
export const meshSnippet: WgslSnippet = {
  key: "mesh",
  code: /* wgsl */ `
// GetPixelLuma() times 2 * 10^6, exact for 8-bit pixels and halves.
fn lens_mesh_luma(p: vec4f) -> i32 {
  let c = vec3i(round(2.0 * p.rgb));
  if (c.x == c.y && c.y == c.z) {
    return c.x * 1000000;
  }
  return 212656 * c.x + 715158 * c.y + 72186 * c.z;
}

fn lens_interpolate(x: f32, y: f32) -> vec4f {
  let x0 = floor(x);
  let y0 = floor(y);
  var p = array<vec4f, 4>(
    lens_pixel(x0, y0),
    lens_pixel(x0 + 1.0, y0),
    lens_pixel(x0, y0 + 1.0),
    lens_pixel(x0 + 1.0, y0 + 1.0)
  );
  let lumaX = lens_mesh_luma(p[0]) - lens_mesh_luma(p[3]);
  let lumaY = lens_mesh_luma(p[1]) - lens_mesh_luma(p[2]);
  var dx = x - x0;
  var dy = y - y0;
  // Corner pixel indices (p, x, y) of the triangle, as in MeshInterpolate().
  var corners: vec3u;
  if (abs(lumaX) < abs(lumaY)) {
    // Diagonal 0-3 NW-SE.
    if (dx <= dy) {
      // Bottom-left triangle (pixel: 2, diagonal: 0-3).
      dy = 1.0 - dy;
      corners = vec3u(2u, 3u, 0u);
    } else {
      // Top-right triangle (pixel: 1, diagonal: 0-3).
      dx = 1.0 - dx;
      corners = vec3u(1u, 0u, 3u);
    }
  } else {
    // Diagonal 1-2 NE-SW.
    if (dx <= 1.0 - dy) {
      // Top-left triangle (pixel: 0, diagonal: 1-2).
      corners = vec3u(0u, 1u, 2u);
    } else {
      // Bottom-right triangle (pixel: 3, diagonal: 1-2).
      dx = 1.0 - dx;
      dy = 1.0 - dy;
      corners = vec3u(3u, 2u, 1u);
    }
  }
  let cp = p[corners.x];
  let cx = p[corners.y];
  let cy = p[corners.z];
  let wp = lens_alpha_weight(cp);
  let wx = lens_alpha_weight(cx);
  let wy = lens_alpha_weight(cy);
  // MeshInterpolate(): dx * x + dy * y + (1 - dx - dy) * p.
  let de = 1.0 - dx - dy;
  let gamma = lens_perceptible_reciprocal(dx * wx + dy * wy + de * wp);
  let rgb = gamma * (dx * wx * cx.rgb + dy * wy * cy.rgb + de * wp * cp.rgb);
  let alphaGamma = dx + dy + de;
  let alpha = alphaGamma * (dx * cx.a + dy * cy.a + de * cp.a);
  return lens_to_quantum(vec4f(rgb, alpha));
}
`,
};

/**
 * Interpolation snippets by method. Every built-in method has one.
 * @internal
 */
export const interpolationSnippets: ReadonlyMap<
  InterpolationMethod,
  WgslSnippet
> = new Map([
  [InterpolationMethod.AVERAGE, average4Snippet],
  [InterpolationMethod.AVERAGE_9, average9Snippet],
  [InterpolationMethod.AVERAGE_16, average16Snippet],
  [InterpolationMethod.BACKGROUND, backgroundInterpolationSnippet],
  [InterpolationMethod.BILINEAR, bilinearSnippet],
  [InterpolationMethod.BLEND, blendSnippet],
  [InterpolationMethod.CATROM, catromSnippet],
  [InterpolationMethod.INTEGER, integerSnippet],
  [InterpolationMethod.MESH, meshSnippet],
  [InterpolationMethod.NEAREST, nearestSnippet],
  [InterpolationMethod.SPLINE, splineSnippet],
]);
