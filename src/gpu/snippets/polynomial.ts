import { Polynomial } from "../../pixel-mapper";
import { ALWAYS_VALID } from "./fixedLayout";
import type { MapperCoefficientsContext, MapperSnippet } from "./WgslSnippet";

/**
 * Exponents [i, j] of x^i·y^j of the polynomial basis terms, in ImageMagick's
 * order (poly_basis_fn(): 1, x, y, xy, x², y², then x^d … y^d per degree d).
 * @internal
 */
export const POLYNOMIAL_TERMS: readonly (readonly [number, number])[] = [
  [0, 0],
  [1, 0],
  [0, 1],
  [1, 1],
  [2, 0],
  [0, 2],
  [3, 0],
  [2, 1],
  [1, 2],
  [0, 3],
  [4, 0],
  [3, 1],
  [2, 2],
  [1, 3],
  [0, 4],
  [5, 0],
  [4, 1],
  [3, 2],
  [2, 3],
  [1, 4],
  [0, 5],
];

/**
 * Binomial coefficient.
 *
 * @param n
 * @param k
 */
function binomial(n: number, k: number): number {
  let result = 1;
  for (let i = 1; i <= k; i++) {
    result = (result * (n - k + i)) / i;
  }
  return result;
}

/**
 * Rewrites the polynomial coefficients of one axis for normalised
 * coordinates x' = (x - cx) / s, y' = (y - cy) / s: the same polynomial,
 * with every basis term at most 1 in magnitude over the output.
 *
 * Substituting x = cx + s·x' into x^i·y^j and expanding gives terms
 * x'^a·y'^b with a <= i and b <= j, all in the basis of the same order
 * (order 1.5: x·y gives 1, x', y', x'·y').
 *
 * @internal
 * @param coefficients Coefficients of the basis terms, in POLYNOMIAL_TERMS
 *   order.
 * @param cx
 * @param cy
 * @param s
 */
export function normalisePolynomial(
  coefficients: readonly number[],
  cx: number,
  cy: number,
  s: number
): number[] {
  const n = coefficients.length;
  const result = new Array<number>(n).fill(0);
  const index = (a: number, b: number) =>
    POLYNOMIAL_TERMS.findIndex(([i, j]) => i === a && j === b);
  for (let k = 0; k < n; k++) {
    const [i, j] = POLYNOMIAL_TERMS[k];
    for (let a = 0; a <= i; a++) {
      const xFactor = binomial(i, a) * Math.pow(cx, i - a) * Math.pow(s, a);
      for (let b = 0; b <= j; b++) {
        const yFactor = binomial(j, b) * Math.pow(cy, j - b) * Math.pow(s, b);
        result[index(a, b)] += coefficients[k] * xFactor * yFactor;
      }
    }
  }
  return result;
}

/**
 * Returns the WGSL code for given number of terms: the terms unrolled,
 * summed from the highest degree down, so the (largest) constant term comes
 * last; the partial derivatives likewise.
 *
 * @param n
 */
function polynomialCode(n: number): string {
  const lines: string[] = [];
  const power = (name: string, e: number) =>
    e === 0 ? "" : Array(e).fill(name).join(" * ");
  for (let k = n - 1; k >= 0; k--) {
    const [i, j] = POLYNOMIAL_TERMS[k];
    const term = [power("x", i), power("y", j)].filter(Boolean).join(" * ");
    const basis = term ? ` * ${term}` : "";
    lines.push(
      `  u += lens_coeffs[${3 + k}]${basis};`,
      `  v += lens_coeffs[${3 + n + k}]${basis};`
    );
  }
  // Partial derivatives: d(x'^i·y'^j)/dx' = i·x'^(i-1)·y'^j, and
  // dx'/dx = 1 / s.
  const derivativeLines: string[] = [];
  for (let k = n - 1; k >= 0; k--) {
    const [i, j] = POLYNOMIAL_TERMS[k];
    const derivative = (factor: number, a: number, b: number) =>
      [factor === 1 ? "" : `${factor}.0`, power("x", a), power("y", b)]
        .filter(Boolean)
        .join(" * ") || "1.0";
    if (i > 0) {
      const dx = derivative(i, i - 1, j);
      derivativeLines.push(
        `  d.x += lens_coeffs[${3 + k}] * ${dx};`,
        `  d.z += lens_coeffs[${3 + n + k}] * ${dx};`
      );
    }
    if (j > 0) {
      const dy = derivative(j, i, j - 1);
      derivativeLines.push(
        `  d.y += lens_coeffs[${3 + k}] * ${dy};`,
        `  d.w += lens_coeffs[${3 + n + k}] * ${dy};`
      );
    }
  }
  return /* wgsl */ `
fn lens_reverse_map(p: vec2f) -> vec2f {
  let x = (p.x - lens_coeffs[0]) * lens_coeffs[2];
  let y = (p.y - lens_coeffs[1]) * lens_coeffs[2];
  var u = 0.0;
  var v = 0.0;
${lines.join("\n")}
  return vec2f(u, v);
}

// Polynomial.getPartialDerivatives(), for the normalised coordinates.
fn lens_partial_derivatives(p: vec2f) -> vec4f {
  let x = (p.x - lens_coeffs[0]) * lens_coeffs[2];
  let y = (p.y - lens_coeffs[1]) * lens_coeffs[2];
  var d = vec4f(0.0);
${derivativeLines.join("\n")}
  return d * lens_coeffs[2];
}
${ALWAYS_VALID}`;
}

/**
 * Polynomial mapper (also from BilinearReverse, order 1.5): one program per
 * number of terms. Coefficients: [cx, cy, 1 / s, the u terms, the v
 * terms], rewritten in f64 for coordinates centred on the output and scaled
 * to about [-1, 1] (normalisePolynomial()): with raw pixel coordinates a
 * quintic's x⁵ terms reach 10¹⁵ and cancel each other far beyond f32
 * precision. s is a power of two and cx, cy integers, so the shader computes
 * the normalised coordinates exactly.
 * @internal
 */
export const polynomialSnippet: MapperSnippet = {
  name: "Polynomial",
  supports: (mapper) => mapper.constructor === Polynomial,
  compile: (mapper) => {
    const { coeffs } = mapper as Polynomial;
    const n = coeffs[1];
    return {
      key: `polynomial-${n}`,
      code: polynomialCode(n),
      coefficients: ({ viewport, scaling }: MapperCoefficientsContext) => {
        const cx = Math.round(((viewport.x1 + viewport.x2 + 1) / 2) * scaling);
        const cy = Math.round(((viewport.y1 + viewport.y2 + 1) / 2) * scaling);
        const halfExtent =
          (Math.max(viewport.getWidth(), viewport.getHeight()) / 2) * scaling;
        const s = Math.pow(2, Math.ceil(Math.log2(Math.max(1, halfExtent))));
        return [
          cx,
          cy,
          1 / s,
          ...normalisePolynomial(coeffs.slice(2, 2 + n), cx, cy, s),
          ...normalisePolynomial(coeffs.slice(2 + n, 2 + 2 * n), cx, cy, s),
        ];
      },
    };
  },
};
