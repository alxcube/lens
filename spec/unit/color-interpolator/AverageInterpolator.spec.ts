import { beforeEach, describe, expect, it, vi } from "vitest";
import { AverageInterpolator, isColor } from "../../../src";
import { createFakeImage } from "../../mock/FakeImage";
import {
  createFakeImageAdapter,
  type FakeImageAdapter,
} from "../../mock/FakeImageAdapter";

describe("AverageInterpolator class", () => {
  let adapter: FakeImageAdapter;
  let interpolator: AverageInterpolator;
  beforeEach(() => {
    adapter = createFakeImageAdapter(createFakeImage(10, 10));
    interpolator = new AverageInterpolator(2);
  });

  describe("constructor()", () => {
    it("should throw RangeError if passed argument is other than 2, 3 or 4", () => {
      // @ts-expect-error testing error case
      expect(() => new AverageInterpolator(5)).toThrow(RangeError);
    });
  });

  describe("interpolate() method", () => {
    it("should return Color", () => {
      expect(isColor(interpolator.interpolate(adapter, 0, 0))).toBe(true);
    });

    it("should call ImageAdapter.getPixelColor() 4 times when passed 2 in constructor", () => {
      const spy = vi.spyOn(adapter, "getPixelColor");
      interpolator.interpolate(adapter, 0, 0);
      expect(spy).toHaveBeenCalledTimes(4);
    });

    it("should call ImageAdapter.getPixelColor() 9 times when passed 3 in constructor", () => {
      const spy = vi.spyOn(adapter, "getPixelColor");
      const interpolator = new AverageInterpolator(3);
      interpolator.interpolate(adapter, 0, 0);
      expect(spy).toHaveBeenCalledTimes(9);
    });

    it("should call ImageAdapter.getPixelColor() 16 times when passed 4 in constructor", () => {
      const spy = vi.spyOn(adapter, "getPixelColor");
      const interpolator = new AverageInterpolator(4);
      interpolator.interpolate(adapter, 0, 0);
      expect(spy).toHaveBeenCalledTimes(16);
    });
  });
});
