import { beforeEach, describe, expect, it, vi } from "vitest";
import { isColor, isColorResampler, PointResamplerFactory } from "../../../src";
import type { ColorResampler, ReversePixelMapper } from "../../../src";
import { createFakeImage, FakeImage } from "../../mock/FakeImage";
import {
  createFakeImageAdapter,
  FakeImageAdapter,
} from "../../mock/FakeImageAdapter";
import { FakeReversePixelMapper } from "../../mock/FakeReversePixelMapper";
import { testServiceContainer } from "../../testServiceContainer";

describe("PointResampler class", () => {
  let image: FakeImage;
  let imageAdapter: FakeImageAdapter;
  let factory: PointResamplerFactory;
  let mapper: FakeReversePixelMapper;
  let resampler: ColorResampler;
  beforeEach(() => {
    image = createFakeImage(10, 10);
    imageAdapter = createFakeImageAdapter(image);
    mapper = new FakeReversePixelMapper();
    factory = new PointResamplerFactory(
      testServiceContainer.resolve("ColorInterpolatorFactory")
    );
    resampler = factory.create(imageAdapter, mapper);
  });

  it("should be ColorResampler", () => {
    expect(isColorResampler(resampler)).toBe(true);
  });

  it("should be able to set and get output scaling", () => {
    resampler.setScaling(10);
    expect(resampler.getScaling()).toBe(10);
  });

  describe("getResampledColor() method", () => {
    it("should return color", () => {
      expect(isColor(resampler.getResampledColor(0, 0))).toBe(true);
    });

    it("should call getPixelColor() method on image adapter", () => {
      const spy = vi.spyOn(imageAdapter, "getPixelColor");
      resampler.getResampledColor(0, 0);
      expect(spy).toHaveBeenCalled();
    });

    it("should call reverseMap(), getValidity() and not call getPartialDerivatives() methods on pixel mapper", () => {
      const reverseMapSpy = vi.spyOn(mapper, "reverseMap");
      const getValiditySpy = vi.spyOn(mapper, "getValidity");
      const getPartialDerivativesSpy = vi.spyOn(
        mapper,
        "getPartialDerivatives"
      );
      resampler.getResampledColor(0, 2);
      expect(reverseMapSpy).toHaveBeenCalled();
      expect(getValiditySpy).toHaveBeenCalled();
      expect(getPartialDerivativesSpy).not.toHaveBeenCalled();
    });
  });

  describe("validity blending", () => {
    // Identity mapper with validity 0.25.
    const partlyValidMapper: ReversePixelMapper = {
      reverseMap: (x, y) => [x, y],
      getValidity: () => 0.25,
    };

    it("should blend with matte color by validity, weighting colors by alpha (CompositePixelInfoBlend)", () => {
      vi.spyOn(imageAdapter, "getPixelColor").mockReturnValue([
        200, 100, 50, 255,
      ]);
      const point = factory.create(imageAdapter, partlyValidMapper, {
        matteColor: [0, 0, 0, 0],
      });
      // Transparent matte lowers alpha only, the color is kept.
      expect(point.getResampledColor(4, 4)).toEqual([200, 100, 50, 64]);
    });

    it("should mix colors of opaque resampled and matte colors by validity", () => {
      vi.spyOn(imageAdapter, "getPixelColor").mockReturnValue([
        200, 100, 0, 255,
      ]);
      const point = factory.create(imageAdapter, partlyValidMapper, {
        matteColor: [0, 0, 200, 255],
      });
      expect(point.getResampledColor(4, 4)).toEqual([50, 25, 150, 255]);
    });
  });
});
