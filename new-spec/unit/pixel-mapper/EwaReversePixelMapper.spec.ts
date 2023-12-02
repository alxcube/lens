import { describe, expect, it } from "vitest";
import { isEwaReversePixelMapper } from "../../../new-src";

describe("isEwaReversePixelMapper() function", () => {
  it("should return true if passed object implements EwaReversePixelMapper interface and false otherwise", () => {
    const mapper = {
      isConstantPartialDerivatives: true,
      reverseMap: () => [1, 1],
      getValidity: () => 1,
      getPartialDerivatives: () => [1, 0, 0, 1],
    };

    expect(isEwaReversePixelMapper(mapper)).toBe(true);

    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
    // @ts-ignore
    delete mapper.getPartialDerivatives;
    expect(isEwaReversePixelMapper(mapper)).toBe(false);
  });
});
