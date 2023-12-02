import { beforeEach, describe, expect, it } from "vitest";
import { RgbaColorStringParser } from "../../../new-src";

describe("RgbaColorStringParser class", () => {
  let parser: RgbaColorStringParser;
  beforeEach(() => {
    parser = new RgbaColorStringParser();
  });

  it("should parse color string in rgb(a) format and return Color", () => {
    expect(parser.parse("rgba(255, 255, 255, 1")).toEqual([255, 255, 255, 255]);
    expect(parser.parse("rgba(100%, 50%, 0, .1")).toEqual([255, 128, 0, 26]);
    expect(parser.parse("rgb(10, 40, 200)")).toEqual([10, 40, 200, 255]);
  });

  it("should respect quantum range", () => {
    expect(parser.parse("rgba(255, 255, 255, 1)", 511)).toEqual([
      511, 511, 511, 511,
    ]);
    expect(parser.parse("rgba(100%, 50%, 0, .1", 511)).toEqual([
      511, 256, 0, 51,
    ]);
    expect(parser.parse("rgb(10, 40, 200)", 511)).toEqual([20, 80, 401, 511]);
  });
});
