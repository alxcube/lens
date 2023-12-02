import type { Color } from "../types";
import type { ColorStringParser } from "./ColorStringParser";

export class TransparentStringParser implements ColorStringParser {
  parse(colorString: string): Color | undefined {
    if (colorString !== "transparent") {
      return;
    }
    return [0, 0, 0, 0];
  }
}
