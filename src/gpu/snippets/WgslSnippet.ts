import type { Viewport } from "../../pixel-accessor";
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
 * Mapper state the coefficients are read from when processing: by then best
 * fit and the output viewport have been applied to the mapper.
 * @internal
 */
export interface MapperCoefficientsContext {
  /**
   * Output viewport, in output (pre-scaling) pixel coordinates.
   */
  readonly viewport: Viewport;

  /**
   * Output scaling: shader coordinates are viewport coordinates times this.
   */
  readonly scaling: number;
}

/**
 * GPU program of one mapper instance: WGSL code defining
 * `fn lens_reverse_map(p: vec2f) -> vec2f` and
 * `fn lens_validity(p: vec2f, scaling: f32) -> f32`, which read the
 * coefficients from `lens_coeffs: array<f32>`. The key identifies the code:
 * mappers whose coefficient layout changes the code (polynomial order) get
 * one key, and one pipeline, per layout.
 * @internal
 */
export interface MapperProgram extends WgslSnippet {
  /**
   * Returns the coefficients in the order the code reads them. Computed in
   * f64 on CPU (rescaled or recentred where f32 needs it). At least one
   * value.
   *
   * @param context
   */
  coefficients(context: MapperCoefficientsContext): ArrayLike<number>;

  /**
   * Returns the work of one `lens_reverse_map()` call in samples (as a source
   * pixel read by a resampler), for mappers whose work grows with their
   * coefficients (Shepards: one per control point); undefined for the
   * others, whose work is a small constant.
   *
   * @param coefficients The coefficients() values.
   */
  pixelCost?(coefficients: ArrayLike<number>): number;
}

/**
 * GPU implementation of a reverse pixel mapper class.
 * @internal
 */
export interface MapperSnippet {
  /**
   * Name of the implemented mapper class.
   */
  readonly name: string;

  /**
   * Returns true if this snippet implements given mapper exactly. Checks the
   * exact class: a subclass may override reverseMap().
   *
   * @param mapper
   */
  supports(mapper: ReversePixelMapper): boolean;

  /**
   * Returns the program for given supported mapper.
   *
   * @param mapper
   */
  compile(mapper: ReversePixelMapper): MapperProgram;
}
