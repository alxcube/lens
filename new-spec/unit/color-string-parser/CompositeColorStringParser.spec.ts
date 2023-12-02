import { beforeEach, describe, expect, it } from "vitest";
import { CompositeColorStringParser, serviceContainer } from "../../../new-src";

describe("CompositeColorStringParser class", () => {
  let parser: CompositeColorStringParser;
  beforeEach(() => {
    parser = new CompositeColorStringParser(
      serviceContainer.resolve("ColorStringParsersPool")
    );
  });

  it("should parse color string in different formats", () => {
    expect(parser.parse("#ff7f3f00")).toEqual([255, 127, 63, 0]);
    expect(parser.parse("#ff7f3f")).toEqual([255, 127, 63, 255]);
    expect(parser.parse("#f73")).toEqual([255, 119, 51, 255]);
    expect(parser.parse("rgba(100%, 50%, 25%, 0.5)")).toEqual([
      255, 128, 64, 128,
    ]);
    expect(parser.parse("rgba(127, 81, 42, .2)")).toEqual([127, 81, 42, 51]);
    expect(parser.parse("rgb(10, 20, 30)")).toEqual([10, 20, 30, 255]);
    expect(parser.parse("rgb(100%, 100%, 100%)")).toEqual([255, 255, 255, 255]);
    expect(parser.parse("transparent")).toEqual([0, 0, 0, 0]);
  });

  it("should respect quantum range", () => {
    expect(parser.parse("#ff7f3f00", 511)).toEqual([511, 254, 126, 0]);
    expect(parser.parse("#ff7f3f", 511)).toEqual([511, 254, 126, 511]);
    expect(parser.parse("#f73", 511)).toEqual([511, 238, 102, 511]);
    expect(parser.parse("rgba(100%, 50%, 25%, 0.5)", 511)).toEqual([
      511, 256, 128, 256,
    ]);
    expect(parser.parse("rgba(127, 81, 42, .2)", 511)).toEqual([
      254, 162, 84, 102,
    ]);
    expect(parser.parse("rgb(10, 20, 30)", 511)).toEqual([20, 40, 60, 511]);
    expect(parser.parse("rgb(100%, 100%, 100%)", 511)).toEqual([
      511, 511, 511, 511,
    ]);
    expect(parser.parse("transparent", 511)).toEqual([0, 0, 0, 0]);
  });

  it("should return undefined if color string can't be parsed", () => {
    expect(parser.parse("not-a-color")).toBeUndefined();
  });
});
