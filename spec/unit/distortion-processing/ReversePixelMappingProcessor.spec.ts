import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  AbortException,
  type ColorResampler,
  ReversePixelMappingProcessor,
} from "../../../src";
import { createFakeImage } from "../../mock/FakeImage";
import { createFakeImageAdapter } from "../../mock/FakeImageAdapter";
import type { FakeImageAdapter } from "../../mock/FakeImageAdapter";
import { FakeReversePixelMapper } from "../../mock/FakeReversePixelMapper";
import { testServiceContainer } from "../../testServiceContainer";

describe("ReversePixelMappingProcessor class", () => {
  let sourceImage: FakeImageAdapter;
  let targetImage: FakeImageAdapter;
  let mapper: FakeReversePixelMapper;
  let resampler: ColorResampler;
  let processor: ReversePixelMappingProcessor;
  let abortController: AbortController;
  beforeEach(() => {
    sourceImage = createFakeImageAdapter(createFakeImage(10, 10));
    targetImage = createFakeImageAdapter(createFakeImage(10, 10));
    mapper = new FakeReversePixelMapper();
    resampler = testServiceContainer
      .resolve("ColorResamplerResolver")
      .resolve(sourceImage, mapper, { preferredResampler: "point" });
    abortController = new AbortController();
    processor = new ReversePixelMappingProcessor(50, abortController.signal);
  });

  describe("process() method", () => {
    it("should call resampler's getResampledColor() method for each pixel of target image and return promise of target image", async () => {
      const spy = vi.spyOn(resampler, "getResampledColor");
      expect(await processor.process(targetImage, resampler)).toBe(targetImage);
      expect(spy).toHaveBeenCalledTimes(targetImage.getViewport().getArea());
    });

    it("should reject with AbortException if given abortSignal is aborted", async () => {
      abortController.abort("abort");
      await expect(() =>
        processor.process(targetImage, resampler)
      ).rejects.toThrow(AbortException);
    });
  });
});
