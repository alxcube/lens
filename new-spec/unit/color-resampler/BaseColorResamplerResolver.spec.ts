import { beforeEach, describe, expect, it } from "vitest";
import {
  BaseColorResamplerResolver,
  EwaResampler,
  FilterName,
  PointResampler,
} from "../../../new-src";
import type { ColorResamplerResolver } from "../../../new-src/color-resampler/ColorResamplerResolver";
import { createFakeImage, FakeImage } from "../../mock/FakeImage";
import {
  createFakeImageAdapter,
  FakeImageAdapter,
} from "../../mock/FakeImageAdapter";
import { FakeResampleFilter } from "../../mock/FakeResampleFilter";
import { FakeReversePixelMapper } from "../../mock/FakeReversePixelMapper";
import { testServiceContainer } from "../../testServiceContainer";

describe("BaseColorResamplerResolver class", () => {
  let resolver: ColorResamplerResolver;
  let image: FakeImage;
  let imageAdapter: FakeImageAdapter;
  let mapper: FakeReversePixelMapper;
  let filter: FakeResampleFilter;
  beforeEach(() => {
    image = createFakeImage(10, 10);
    imageAdapter = createFakeImageAdapter(image);
    mapper = new FakeReversePixelMapper();
    filter = new FakeResampleFilter(2);
    resolver = testServiceContainer.resolve("ColorResamplerResolver");
  });

  it("should be instance of BaseColorResamplerResolver", () => {
    expect(resolver).toBeInstanceOf(BaseColorResamplerResolver);
  });

  describe("resolve() method", () => {
    it("should return instance of PointResampler if 'filter' option was not passed", () => {
      const resampler = resolver.resolve(imageAdapter, mapper);
      expect(resampler).toBeInstanceOf(PointResampler);
    });

    it("should return instance of PointResampler even if 'filter' option was passed, but 'preferredResampler' option is set to 'point'", () => {
      const resampler = resolver.resolve(imageAdapter, mapper, {
        filter: "Robidoux",
        preferredResampler: "point",
      });
      expect(resampler).toBeInstanceOf(PointResampler);
    });

    it("should return instance of EwaResampler if filter option was passed", () => {
      const resampler = resolver.resolve(imageAdapter, mapper, {
        filter: "Robidoux",
      });
      expect(resampler).toBeInstanceOf(EwaResampler);
    });

    it("should throw TypeError if 'preferredResampler' option is set to 'ewa', but no 'filter' option was passed", () => {
      expect(() =>
        resolver.resolve(imageAdapter, mapper, { preferredResampler: "ewa" })
      ).toThrow(TypeError);
    });

    it("should accept FilterName as 'filter' option", () => {
      expect(
        resolver.resolve(imageAdapter, mapper, {
          filter: FilterName.ROBIDOUX_SHARP,
        })
      ).toBeInstanceOf(EwaResampler);
    });

    it("should accept ResampleFilterPreset as 'filter' option", () => {
      expect(
        resolver.resolve(imageAdapter, mapper, {
          filter: {
            filterFunctionFactory: "Box",
            filterFunctionFactoryArgs: [],
            windowFunctionFactory: "Box",
            windowFunctionFactoryArgs: [],
            support: 2,
            scale: 1,
            blur: 1,
            windowSupport: 2,
          },
        })
      ).toBeInstanceOf(EwaResampler);
    });

    it("should accept ResampleFilterInstance as 'filter' option", () => {
      expect(resolver.resolve(imageAdapter, mapper, { filter })).toBeInstanceOf(
        EwaResampler
      );
    });
  });
});
