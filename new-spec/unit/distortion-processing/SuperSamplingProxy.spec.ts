import { beforeEach, describe, expect, it, vi } from "vitest";
import { type ColorResampler, SuperSamplingProxy } from "../../../new-src";
import { FakeDistortionProcessor } from "../../mock/FakeDistortionProcessor";
import { createFakeImage } from "../../mock/FakeImage";
import { createFakeImageAdapter } from "../../mock/FakeImageAdapter";
import type { FakeImageAdapter } from "../../mock/FakeImageAdapter";
import { FakeReversePixelMapper } from "../../mock/FakeReversePixelMapper";
import { testServiceContainer } from "../../testServiceContainer";

describe("SuperSamplingProxy class", () => {
  let sourceImage: FakeImageAdapter;
  let targetImage: FakeImageAdapter;
  let mapper: FakeReversePixelMapper;
  let resampler: ColorResampler;
  let processor: FakeDistortionProcessor;
  let proxy: SuperSamplingProxy;
  const width = 10;
  const height = 10;
  const superSamplingFactor = 2;
  beforeEach(() => {
    sourceImage = createFakeImageAdapter(createFakeImage(width, height));
    targetImage = createFakeImageAdapter(
      createFakeImage(width * superSamplingFactor, height * superSamplingFactor)
    );
    mapper = new FakeReversePixelMapper();
    resampler = testServiceContainer
      .resolve("ColorResamplerResolver")
      .resolve(sourceImage, mapper);
    processor = new FakeDistortionProcessor();
    proxy = new SuperSamplingProxy(processor, superSamplingFactor);
  });

  describe("process() method", () => {
    it("should call resampler's setScaling() method and return promise of scaled image adapter", async () => {
      expect(targetImage.width).toBe(width * superSamplingFactor);
      expect(targetImage.height).toBe(height * superSamplingFactor);
      const spy = vi.spyOn(resampler, "setScaling");
      const resultImage = await proxy.process(targetImage, resampler);
      expect(spy).toHaveBeenCalledWith(1 / superSamplingFactor);
      expect(resultImage.width).toBe(width);
      expect(resultImage.height).toBe(height);
    });
  });
});
