import { beforeEach, describe, expect, it } from "vitest";
import { TransparentStringParser } from "../../../new-src";

describe("TransparentStringParser class", () => {
  let parser: TransparentStringParser;
  beforeEach(() => {
    parser = new TransparentStringParser();
  });

  it("should return color [0, 0, 0, 0] if passed string 'transparent' and undefined otherwise", () => {
    expect(parser.parse("transparent")).toEqual([0, 0, 0, 0]);
    expect(parser.parse("#ff0000")).toBeUndefined();
  });
});
