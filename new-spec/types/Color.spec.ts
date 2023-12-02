import { describe, expect, it } from "vitest";
import { isColor } from "../../new-src";

describe("isColor() function", () => {
  it("should return true if passed array of 4 numbers and false otherwise", () => {
    expect(isColor([0, 0, 0, 0])).toBe(true);
    expect(isColor([0, 0, 0])).toBe(false);
    expect(isColor([0, 0, 0, 0, 0])).toBe(false);
    expect(isColor([0, 0, 0, "0"])).toBe(false);
  });
});
