import type { ReversePixelMapper } from "../../pixel-mapper";

/**
 * WGSL code of one pipeline component. The code defines the functions of its
 * component's fixed signature (see composeShader()) and may use the shared
 * bindings and helpers of the shader prelude; helper names it adds must start
 * with its own prefix so snippets can be combined freely.
 * @internal
 */
export interface WgslSnippet {
  /**
   * Unique key, part of the pipeline cache key.
   */
  readonly key: string;

  /**
   * WGSL source.
   */
  readonly code: string;
}

/**
 * WGSL implementation of a reverse pixel mapper. Defines
 * `fn lens_reverse_map(p: vec2f) -> vec2f` and
 * `fn lens_validity(p: vec2f, scaling: f32) -> f32`, which read the mapper's
 * coefficients from `lens_coeffs: array<f32>`.
 * @internal
 */
export interface MapperSnippet extends WgslSnippet {
  /**
   * Returns true if this snippet implements given mapper exactly.
   *
   * @param mapper
   */
  supports(mapper: ReversePixelMapper): boolean;

  /**
   * Returns the mapper's coefficients, in the order the WGSL code reads them
   * from `lens_coeffs`. At least one value.
   *
   * @param mapper
   */
  coefficients(mapper: ReversePixelMapper): number[];
}
