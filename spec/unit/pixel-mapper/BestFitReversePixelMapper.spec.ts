import { describe, expect, it } from "vitest";
import {
  isBestFitInEffect,
  isBestFitReversePixelMapper,
  isSourceOffsetCorrected,
} from "../../../src";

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

describe("isBestFitInEffect() function", () => {
  const plain = { reverseMap: () => [1, 1], getValidity: () => 1 };
  const bestFit = { ...plain, getBestFitViewport: () => ({}) };
  const forced = { ...bestFit, forceBestFit: true };
  const literal = { x: 0, y: 0, width: 10, height: 10 };

  it("should be true only for best-fit mappers with viewport true or 'bestFit'", () => {
    expect(isBestFitInEffect(bestFit as never, "bestFit")).toBe(true);
    expect(isBestFitInEffect(bestFit as never, true)).toBe(true);
    expect(isBestFitInEffect(bestFit as never, false)).toBe(false);
    expect(isBestFitInEffect(bestFit as never, undefined)).toBe(false);
    expect(isBestFitInEffect(bestFit as never, literal)).toBe(false);
    expect(isBestFitInEffect(plain as never, "bestFit")).toBe(false);
  });

  it("should always be true for mappers that force best fit", () => {
    expect(isBestFitInEffect(forced as never, undefined)).toBe(true);
    expect(isBestFitInEffect(forced as never, literal)).toBe(true);
  });
});

describe("isSourceOffsetCorrected() function", () => {
  const bestFit = {
    reverseMap: () => [1, 1],
    getValidity: () => 1,
    getBestFitViewport: () => ({}),
  };
  const arcLike = {
    ...bestFit,
    forceBestFit: true,
    skipSourceOffsetCorrection: true,
  };

  it("should follow isBestFitInEffect() for ordinary mappers", () => {
    expect(isSourceOffsetCorrected(bestFit as never, "bestFit")).toBe(true);
    expect(isSourceOffsetCorrected(bestFit as never, false)).toBe(false);
  });

  it("should be false for mappers that skip the correction (Arc)", () => {
    expect(isSourceOffsetCorrected(arcLike as never, "bestFit")).toBe(false);
    expect(isSourceOffsetCorrected(arcLike as never, undefined)).toBe(false);
  });
});
