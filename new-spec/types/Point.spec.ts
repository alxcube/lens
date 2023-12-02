import { describe, expect, it } from "vitest";
import { isPoint } from "../../new-src";

describe("isPoint() function", () => {
  it("should return true if passed array of 2 numbers and false otherwise", () => {
    expect(isPoint([1, 1])).toBe(true);
    expect(isPoint([])).toBe(false);
    expect(isPoint([1, 2, 3])).toBe(false);
    expect(isPoint([1, "2"])).toBe(false);
    expect(isPoint([1])).toBe(false);
  });
});
