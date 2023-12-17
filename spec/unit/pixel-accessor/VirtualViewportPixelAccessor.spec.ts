import { describe, expect, it } from "vitest";
import { isVirtualViewportPixelAccessor } from "../../../src";

describe("isVirtualViewportPixelAccessor() function", () => {
  it("should return true if given object implements VirtualViewportPixelAccessor interface and false otherwise", () => {
    const candidate = {
      getPixelColor: () => 0,
      setPixelColor: () => 0,
      getQuantumRange: () => 0,
      width: 10,
      height: 10,
    };

    const getViewport = () => undefined;

    expect(isVirtualViewportPixelAccessor(candidate)).toBe(false);

    expect(isVirtualViewportPixelAccessor({ ...candidate, getViewport })).toBe(
      true
    );
  });
});
