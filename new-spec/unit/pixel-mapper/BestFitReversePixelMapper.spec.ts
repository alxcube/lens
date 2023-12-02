import { describe, expect, it } from "vitest";
import { isBestFitReversePixelMapper } from "../../../new-src";

describe("isBestFitReversePixelMapper() function", () => {
  it("should return true if passed object implements BestFitReversePixelMapper interface and false otherwise", () => {
    const mapper = {
      reverseMap: () => [1, 1],
      getValidity: () => 1,
      getBestFitViewport: () => ({}),
    };

    expect(isBestFitReversePixelMapper(mapper)).toBe(true);

    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
    // @ts-ignore
    delete mapper.getBestFitViewport;
    expect(isBestFitReversePixelMapper(mapper)).toBe(false);
  });
});
