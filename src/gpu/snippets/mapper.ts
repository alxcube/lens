import type { ReversePixelMapper } from "../../pixel-mapper";
import { affineSnippet } from "./affine";
import type { MapperSnippet } from "./WgslSnippet";

/**
 * Mapper snippets, checked in order. Mappers none of them supports run on CPU
 * (`fallbackReason: "unsupported-mapper"`).
 * @internal
 */
export const mapperSnippets: readonly MapperSnippet[] = [affineSnippet];

/**
 * Returns the snippet implementing given mapper, if any.
 *
 * @internal
 * @param mapper
 */
export function findMapperSnippet(
  mapper: ReversePixelMapper
): MapperSnippet | undefined {
  return mapperSnippets.find((snippet) => snippet.supports(mapper));
}
