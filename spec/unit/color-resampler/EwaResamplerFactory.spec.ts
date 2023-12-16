import { beforeEach, describe, expect, it, vi } from "vitest";
import { EwaResampler, EwaResamplerFactory } from "../../../src";
import { createFakeImage, FakeImage } from "../../mock/FakeImage";
import {
  createFakeImageAdapter,
  FakeImageAdapter,
} from "../../mock/FakeImageAdapter";
import { FakeResampleFilter } from "../../mock/FakeResampleFilter";
import { FakeReversePixelMapper } from "../../mock/FakeReversePixelMapper";
import { testServiceContainer } from "../../testServiceContainer";

describe("EwaResamplerFactory class", () => {
  let image: FakeImage;
  let imageAdapter: FakeImageAdapter;
  let mapper: FakeReversePixelMapper;
  let filter: FakeResampleFilter;
  let factory: EwaResamplerFactory;
  beforeEach(() => {
    image = createFakeImage(10, 10);
    imageAdapter = createFakeImageAdapter(image);
    mapper = new FakeReversePixelMapper();
    filter = new FakeResampleFilter(2);
    factory = new EwaResamplerFactory(
      testServiceContainer.resolve("ColorInterpolatorFactory")
    );
  });

  it("should have 'supportsEwa' property with value of true", () => {
    expect(factory.supportsEwa).toBe(true);
  });

  it("should have 'requiresResampleFilter' property with value of true", () => {
    expect(factory.requiresResampleFilter).toBe(true);
  });

  describe("create() method", () => {
    it("should return EwaResampler instance", () => {
      expect(
        factory.create(imageAdapter, mapper, { resampleFilter: filter })
      ).toBeInstanceOf(EwaResampler);
    });

    it("should call ResampleFilter's getWeight() method 1024 times", () => {
      const spy = vi.spyOn(filter, "getWeight");
      factory.create(imageAdapter, mapper, { resampleFilter: filter });
      expect(spy).toHaveBeenCalledTimes(1024);
    });

    it("should call ResampleFilter's getWorkingSupport() method", () => {
      const spy = vi.spyOn(filter, "getWorkingSupport");
      factory.create(imageAdapter, mapper, { resampleFilter: filter });
      expect(spy).toHaveBeenCalled();
    });
  });
});
