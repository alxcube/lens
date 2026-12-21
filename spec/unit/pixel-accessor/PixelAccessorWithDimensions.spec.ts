import { describe, expect, it } from "vitest";
import { isPixelAccessorWithDimensions } from "../../../src";

describe("isPixelAccessorWithDimensions() function", () => {
  it("should return true if given object implements PixelAccessorWithDimensions interface and false otherwise", () => {
    const candidate = {
      getPixelColor: () => 0,
      setPixelColor: () => 0,
      getQuantumRange: () => 0,
      width: "10",
      height: "10",
    };

    const width = 10,
      height = 10;

    expect(isPixelAccessorWithDimensions(candidate)).toBe(false);
    expect(isPixelAccessorWithDimensions({ ...candidate, width, height })).toBe(
      true
    );
  });
});
