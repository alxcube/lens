import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  AbortException,
  type Color,
  type ColorResampler,
  type ImageAdapter,
  ReversePixelMappingProcessor,
  Viewport,
  VirtualViewportProxy,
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

    it("should resample and write every pixel once with a fractional viewport origin", async () => {
      const x1 = 0.5;
      const y1 = -1.5;
      targetImage.setViewport(
        Viewport.fromLiteral({ x: x1, y: y1, width: 10, height: 10 })
      );
      const proxy = new VirtualViewportProxy(targetImage);
      const sampled: Array<[number, number]> = [];
      vi.spyOn(resampler, "getResampledColor").mockImplementation(
        (x: number, y: number): Color => {
          sampled.push([x, y]);
          return [x, y, 0, 1];
        }
      );
      const spy = vi.spyOn(
        targetImage as ImageAdapter<unknown>,
        "setPixelColor"
      );

      await processor.process(proxy, resampler);

      const written = spy.mock.calls;
      expect(written).toHaveLength(100);
      expect(sampled).toHaveLength(100);
      for (let j = 0; j < 10; j++) {
        for (let i = 0; i < 10; i++) {
          // Adapter pixel (i, j) gets the color resampled at (x1 + i, y1 + j).
          expect(written[j * 10 + i]).toEqual([i, j, [x1 + i, y1 + j, 0, 1]]);
        }
      }
    });

    it("should continue at the right pixel after yielding", async () => {
      processor = new ReversePixelMappingProcessor(0);
      targetImage.setViewport(
        Viewport.fromLiteral({ x: 0.5, y: 0.5, width: 10, height: 10 })
      );
      const proxy = new VirtualViewportProxy(targetImage);
      const spy = vi.spyOn(
        targetImage as ImageAdapter<unknown>,
        "setPixelColor"
      );
      await processor.process(proxy, resampler);
      const written = new Set(spy.mock.calls.map(([x, y]) => `${x},${y}`));
      expect(spy).toHaveBeenCalledTimes(100);
      expect(written.size).toBe(100);
      expect(written.has("9,9")).toBe(true);
    });

    it("should reject with AbortException if given abortSignal is aborted", async () => {
      abortController.abort("abort");
      await expect(() =>
        processor.process(targetImage, resampler)
      ).rejects.toThrow(AbortException);
    });
  });
});
