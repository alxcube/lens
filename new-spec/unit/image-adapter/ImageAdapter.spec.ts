import { describe, expect, it } from "vitest";
import { isImageAdapter } from "../../../new-src";

describe("isImageAdapter() function", () => {
  it("should return true if passed object implements ImageAdapter interface and false otherwise", () => {
    const emptyMethod = () => undefined;
    const candidate = {
      width: 10,
      height: 10,
      getViewport: emptyMethod,
      setViewport: emptyMethod,
      getBackgroundColor: emptyMethod,
      setBackgroundColor: emptyMethod,
      getVirtualPixelMethod: emptyMethod,
      setVirtualPixelMethod: emptyMethod,
      getInterpolationMethod: emptyMethod,
      getQuantumRange: emptyMethod,
      getPixelColor: emptyMethod,
      setPixelColor: emptyMethod,
      getAverageColor: emptyMethod,
      getBlank: emptyMethod,
      getInterpolatedPixelColor: emptyMethod,
      setInterpolationMethod: emptyMethod,
      scale: emptyMethod,
      getResource: emptyMethod,
      commit: emptyMethod,
    };
    expect(isImageAdapter(candidate)).toBe(true);
    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
    // @ts-ignore
    candidate.width = "10";
    expect(isImageAdapter(candidate)).toBe(false);
  });
});
