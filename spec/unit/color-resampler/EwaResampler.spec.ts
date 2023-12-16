import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  EwaResampler,
  EwaResamplerFactory,
  isColor,
  isColorResampler,
  isEwaColorResampler,
} from "../../../src";
import { createFakeImage, FakeImage } from "../../mock/FakeImage";
import {
  createFakeImageAdapter,
  FakeImageAdapter,
} from "../../mock/FakeImageAdapter";
import { FakeResampleFilter } from "../../mock/FakeResampleFilter";
import { FakeReversePixelMapper } from "../../mock/FakeReversePixelMapper";
import { testServiceContainer } from "../../testServiceContainer";

describe("EwaResampler class", () => {
  let image: FakeImage;
  let imageAdapter: FakeImageAdapter;
  let mapper: FakeReversePixelMapper;
  let filter: FakeResampleFilter;
  let factory: EwaResamplerFactory;
  let resampler: EwaResampler;
  beforeEach(() => {
    image = createFakeImage(10, 10);
    imageAdapter = createFakeImageAdapter(image);
    mapper = new FakeReversePixelMapper();
    filter = new FakeResampleFilter(2);
    factory = new EwaResamplerFactory(
      testServiceContainer.resolve("ColorInterpolatorFactory")
    );
    resampler = factory.create(imageAdapter, mapper, {
      resampleFilter: filter,
    });
  });

  it("should be ColorResampler", () => {
    expect(isColorResampler(resampler)).toBe(true);
  });

  it("should be EwaColorResampler", () => {
    expect(isEwaColorResampler(resampler)).toBe(true);
  });

  it("should be able to set and get output scaling", () => {
    resampler.setScaling(10);
    expect(resampler.getScaling()).toBe(10);
  });

  describe("getResampledColor() method", () => {
    it("should return Color", () => {
      expect(isColor(resampler.getResampledColor(0, 0))).toBe(true);
    });

    it("should call getPixelColor() method on image adapter", () => {
      const spy = vi.spyOn(imageAdapter, "getPixelColor");
      resampler.getResampledColor(0, 0);
      expect(spy).toHaveBeenCalled();
    });

    it("should call reverseMap(), getValidity() and getPartialDerivatives() methods on pixel mapper", () => {
      const reverseMapSpy = vi.spyOn(mapper, "reverseMap");
      const getValiditySpy = vi.spyOn(mapper, "getValidity");
      const getPartialDerivativesSpy = vi.spyOn(
        mapper,
        "getPartialDerivatives"
      );
      resampler.getResampledColor(0, 2);
      expect(reverseMapSpy).toHaveBeenCalled();
      expect(getValiditySpy).toHaveBeenCalled();
      expect(getPartialDerivativesSpy).toHaveBeenCalled();
    });
  });

  describe("getWeightLookupTable() method", () => {
    it("should return array of 1024 numbers", () => {
      const table = resampler.getWeightLookupTable();
      expect(Array.isArray(table));
      expect(table.length).toBe(1024);
      table.forEach((n) => expect(n).toBeTypeOf("number"));
    });
  });
});
