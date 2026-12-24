import type { ReversePixelMapper } from "../../pixel-mapper";
import { affineSnippet } from "./affine";
import { arcSnippet } from "./arc";
import { barrelSnippet } from "./barrel";
import { bilinearForwardSnippet } from "./bilinearForward";
import { cylinder2PlaneSnippet, plane2CylinderSnippet } from "./cylinder";
import { perspectiveSnippet } from "./perspective";
import { gridSnippet } from "./grid";
import { dePolarSnippet, polarSnippet } from "./polar";
import { polynomialSnippet } from "./polynomial";
import { shepardsSnippet } from "./shepards";
import type { MapperSnippet } from "./WgslSnippet";

/**
 * Mapper snippets: every built-in mapper class. Mappers none of them
 * supports (custom mappers, subclasses) run on CPU
 * (`fallbackReason: "unsupported-mapper"`).
 * @internal
 */
export const mapperSnippets: readonly MapperSnippet[] = [
  affineSnippet,
  perspectiveSnippet,
  polynomialSnippet,
  bilinearForwardSnippet,
  arcSnippet,
  polarSnippet,
  dePolarSnippet,
  cylinder2PlaneSnippet,
  plane2CylinderSnippet,
  barrelSnippet,
  shepardsSnippet,
  gridSnippet,
];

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
