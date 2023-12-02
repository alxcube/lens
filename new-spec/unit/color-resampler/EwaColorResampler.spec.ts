import { describe, expect, it } from "vitest";
import { isEwaColorResampler } from "../../../new-src";

describe("isEwaColorResamplerFunction", () => {
  it("should return true if passed object implements EwaColorResampler interface and false otherwise", () => {
    const candidate = {
      getResampledColor: () => [0, 0, 0, 0],
      setScaling: () => undefined,
      getScaling: () => 1,
      getWeightLookupTable: () => [],
    };
    expect(isEwaColorResampler(candidate)).toBe(true);

    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
    // @ts-ignore
    delete candidate.getWeightLookupTable;
    expect(isEwaColorResampler(candidate)).toBe(false);
  });
});
