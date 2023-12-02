import type { Pool } from "../pool";
import type { ColorStringParser } from "./ColorStringParser";

export interface ColorStringParsersPoolTypeMap {
  transparent: ColorStringParser;
  hex: ColorStringParser;
  rgba: ColorStringParser;
  [key: string]: ColorStringParser;
}

export type ColorStringParsersPool = Pool<
  ColorStringParser,
  ColorStringParsersPoolTypeMap
>;
