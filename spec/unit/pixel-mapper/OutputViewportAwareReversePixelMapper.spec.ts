import { describe, expect, it } from "vitest";
import { isOutputViewportAwareReversePixelMapper } from "../../../src";

describe("isOutputViewportAwareReversePixelMapper() function", () => {
  it("should return true if passed object implements OutputViewportAwareReversePixelMapper interface and false otherwise", () => {
    const mapper = {
      reverseMap: () => [1, 1],
      getValidity: () => 1,
      setOutputViewport: () => undefined,
    };
    expect(isOutputViewportAwareReversePixelMapper(mapper)).toBe(true);

    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
    // @ts-ignore
    delete mapper.setOutputViewport;
    expect(isOutputViewportAwareReversePixelMapper(mapper)).toBe(false);
  });
});
