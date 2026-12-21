import { InterpolationMethod } from "../../color-interpolator";
import type { WgslSnippet } from "./WgslSnippet";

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
  let dx = x - x0;
  let dy = y - y0;
  let ex = 1.0 - dx;
  let ey = 1.0 - dy;

  var gamma = ey * (ex * p0.a + dx * p1.a) + dy * (ex * p2.a + dx * p3.a);
  gamma = lens_perceptible_reciprocal(gamma);
  let rgb = gamma * (
    ey * (ex * p0.a * p0.rgb + dx * p1.a * p1.rgb) +
    dy * (ex * p2.a * p2.rgb + dx * p3.a * p3.rgb)
  );

  let alphaGamma = lens_perceptible_reciprocal(
    ey * (ex + dx) + dy * (ex + dx)
  );
  let alpha = alphaGamma * (
    ey * (ex * p0.a + dx * p1.a) + dy * (ex * p2.a + dx * p3.a)
  );
  return vec4f(rgb, alpha);
}
`,
};

/**
 * Interpolation snippets by method. Methods missing here run on CPU.
 * @internal
 */
export const interpolationSnippets: ReadonlyMap<
  InterpolationMethod,
  WgslSnippet
> = new Map([
  [InterpolationMethod.NEAREST, nearestSnippet],
  [InterpolationMethod.BILINEAR, bilinearSnippet],
]);
