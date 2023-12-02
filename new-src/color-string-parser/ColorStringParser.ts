import type { Color } from "../types";

export interface ColorStringParser {
  parse(colorString: string, quantumRange: number): Color | undefined;
}
