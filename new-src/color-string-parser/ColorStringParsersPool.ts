import type { Pool } from "../pool";
import type { ColorStringParser } from "./ColorStringParser";

/**
 * Color string parsers pool key map.
 */
export interface ColorStringParsersPoolTypeMap {
  transparent: ColorStringParser;
  hex: ColorStringParser;
  rgba: ColorStringParser;
  [key: string]: ColorStringParser;
}

/**
 * Color string parsers pool.
 */
export type ColorStringParsersPool = Pool<
  ColorStringParser,
  ColorStringParsersPoolTypeMap
>;
