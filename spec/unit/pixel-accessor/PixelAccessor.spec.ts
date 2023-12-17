import { describe, expect, it } from "vitest";
import { isPixelAccessor } from "../../../src";

describe("isPixelAccessor() function", () => {
  it("should return true if given object implements PixelAccessor interface and false otherwise", () => {
    const candidate = {
      getPixelColor: () => undefined,
      setPixelColor: () => undefined,
      getQuantumRange: "string",
    };

    expect(isPixelAccessor(candidate)).toBe(false);
    expect(isPixelAccessor({ ...candidate, getQuantumRange: () => 0 })).toBe(
      true
    );
  });
});
