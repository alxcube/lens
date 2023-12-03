import type { ImageAdapter } from "../image-adapter";
import type { ColorResamplerFactory } from "./ColorResamplerFactory";
import { EwaResampler } from "./EwaResampler";
import type { Color } from "../types";
import type { ResampleFilter } from "../resample-filter";
import type { ReversePixelMapper } from "../pixel-mapper";

/**
 * EwaResampler factory class.
 */
export class EwaResamplerFactory implements ColorResamplerFactory {
  /**
   * @inheritDoc
   */
  readonly supportsEwa = true;

  /**
   * @inheritDoc
   */
  readonly requiresResampleFilter = true;

  /**
   * @inheritDoc
   */
  create(
    image: ImageAdapter<unknown>,
    reversePixelMapper: ReversePixelMapper,
    matteColor: Color,
    resampleFilter: ResampleFilter
  ): EwaResampler {
    const weightLookupTable = buildWeightLookupTable(resampleFilter);
    const workingSupport = resampleFilter.getWorkingSupport();

    return new EwaResampler(
      image,
      reversePixelMapper,
      weightLookupTable,
      workingSupport,
      matteColor
    );
  }
}

/**
 * Weight lookup table array length.
 * @internal
 */
const WEIGHT_LOOKUP_TABLE_WIDTH = 1024;

/**
 * Builds weight lookup table.
 *
 * @internal
 * @param filter Resample filter.
 */
function buildWeightLookupTable(filter: ResampleFilter): number[] {
  const table = [];
  const support = filter.getWorkingSupport();

  const rScale = support * Math.sqrt(1 / WEIGHT_LOOKUP_TABLE_WIDTH);

  for (let Q = 0; Q < WEIGHT_LOOKUP_TABLE_WIDTH; Q++) {
    table[Q] = filter.getWeight(Math.sqrt(Q) * rScale);
  }

  return table;
}
