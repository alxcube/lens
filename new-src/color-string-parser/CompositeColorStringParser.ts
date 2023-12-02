import type { Color } from "../types";
import type { ColorStringParser } from "./ColorStringParser";
import type { ColorStringParsersPool } from "./ColorStringParsersPool";

export class CompositeColorStringParser implements ColorStringParser {
  constructor(private readonly parsersPool: ColorStringParsersPool) {}

  parse(colorString: string, quantumRange = 255): Color | undefined {
    for (const parser of this.parsersPool.items()) {
      const color = parser.parse(colorString, quantumRange);
      if (color) {
        return color;
      }
    }
  }
}
