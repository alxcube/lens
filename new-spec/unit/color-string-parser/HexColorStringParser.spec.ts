import { beforeEach, describe, expect, it } from "vitest";
import { HexColorStringParser } from "../../../new-src";

describe("HexColorStringParser class", () => {
  let parser: HexColorStringParser;
  beforeEach(() => {
    parser = new HexColorStringParser();
  });

  it("should parse color string in hex format and return Color", () => {
    expect(parser.parse("#f00")).toEqual([255, 0, 0, 255]);
    expect(parser.parse("#0F0")).toEqual([0, 255, 0, 255]);
    expect(parser.parse("#0000Ff")).toEqual([0, 0, 255, 255]);
    expect(parser.parse("#7f7f7f7f")).toEqual([127, 127, 127, 127]);
  });

  it("should respect quantum range", () => {
    expect(parser.parse("#ff7f00", 511)).toEqual([511, 254, 0, 511]);
  });
});
