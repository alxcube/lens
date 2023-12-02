import { describe, expect, it } from "vitest";
import { isReversePixelMapper } from "../../../new-src";

describe("isReversePixelMapper() function", () => {
  it("should return true if passed object implements ReversePixelMapper interface and false otherwise", () => {
    const mapper = {
      reverseMap: () => [1, 1],
      getValidity: () => 1,
    };
    expect(isReversePixelMapper(mapper)).toBe(true);
    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
    // @ts-ignore
    delete mapper.getValidity;
    expect(isReversePixelMapper(mapper)).toBe(false);
  });
});
