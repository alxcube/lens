import { beforeEach, describe, expect, it } from "vitest";
import { PointResampler, PointResamplerFactory } from "../../../src";
import { createFakeImage } from "../../mock/FakeImage";
import type { FakeImage } from "../../mock/FakeImage";
import { createFakeImageAdapter } from "../../mock/FakeImageAdapter";
import type { FakeImageAdapter } from "../../mock/FakeImageAdapter";
import { FakeReversePixelMapper } from "../../mock/FakeReversePixelMapper";
import { testServiceContainer } from "../../testServiceContainer";

describe("PointResamplerFactory class", () => {
  let image: FakeImage;
  let imageAdapter: FakeImageAdapter;
  let factory: PointResamplerFactory;
  let mapper: FakeReversePixelMapper;
  beforeEach(() => {
    image = createFakeImage(10, 10);
    imageAdapter = createFakeImageAdapter(image);
    mapper = new FakeReversePixelMapper();
    factory = new PointResamplerFactory(
      testServiceContainer.resolve("ColorInterpolatorFactory")
    );
  });

  it("should have 'supportsEwa' property with value of false", () => {
    expect(factory.supportsEwa).toBe(false);
  });

  it("should have 'requiresResampleFilter' property with value of false", () => {
    expect(factory.requiresResampleFilter).toBe(false);
  });

  describe("create() method", () => {
    it("should return PointResampler instance", () => {
      expect(factory.create(imageAdapter, mapper, [0, 0, 0, 0])).toBeInstanceOf(
        PointResampler
      );
    });
  });
});
