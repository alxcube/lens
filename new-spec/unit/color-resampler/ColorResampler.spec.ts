import { describe, expect, it } from "vitest";
import { isColorResampler } from "../../../new-src";

describe("isColorResampler() function", () => {
  it("should return true if passed object implements ColorResampler interface and false otherwise", () => {
    const candidate = {
      getResampledColor: () => [0, 0, 0, 0],
      setScaling: () => undefined,
      getScaling: () => 1,
    };
    expect(isColorResampler(candidate)).toBe(true);

    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
    // @ts-ignore
    delete candidate.getScaling;
    expect(isColorResampler(candidate)).toBe(false);
  });
});
