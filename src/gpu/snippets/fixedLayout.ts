import type { ReversePixelMapper } from "../../pixel-mapper";
import type { MapperCoefficientsContext, MapperSnippet } from "./WgslSnippet";

/**
 * Validity of mappers that are valid everywhere.
 * @internal
 */
export const ALWAYS_VALID = /* wgsl */ `
fn lens_validity(p: vec2f, scaling: f32) -> f32 {
  return 1.0;
}
`;

/**
 * Partial derivatives of mappers whose EWA ellipse is the unit circle
 * (`getPartialDerivatives()` returns `[1, 0, 0, 1]`: DePolar,
 * BilinearForward, Shepards).
 * @internal
 */
export const IDENTITY_DERIVATIVES = /* wgsl */ `
fn lens_partial_derivatives(p: vec2f) -> vec4f {
  return vec4f(1.0, 0.0, 0.0, 1.0);
}
`;

/**
 * Defines the snippet of a mapper class whose code doesn't depend on its
 * coefficients: one program, and one pipeline, for every instance.
 *
 * @internal
 * @param mapperClass The exact class implemented.
 * @param key Program key.
 * @param code WGSL code.
 * @param coefficients Returns the coefficients of an instance.
 * @param pixelCost MapperProgram.pixelCost(), if the work varies.
 */
export function defineFixedLayoutSnippet<T extends ReversePixelMapper>(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  mapperClass: abstract new (...args: any[]) => T,
  key: string,
  code: string,
  coefficients: (mapper: T, context: MapperCoefficientsContext) => number[],
  pixelCost?: (coefficients: ArrayLike<number>) => number
): MapperSnippet {
  return {
    name: mapperClass.name,
    supports: (mapper) => mapper.constructor === mapperClass,
    compile: (mapper) => ({
      key,
      code,
      coefficients: (context) => coefficients(mapper as T, context),
      ...(pixelCost ? { pixelCost } : {}),
    }),
  };
}
