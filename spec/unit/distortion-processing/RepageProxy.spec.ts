import { beforeEach, describe, expect, it } from "vitest";
import { type ColorResampler, RepageProxy } from "../../../src";
import { FakeDistortionProcessor } from "../../mock/FakeDistortionProcessor";
import { createFakeImage } from "../../mock/FakeImage";
import {
  createFakeImageAdapter,
  FakeImageAdapter,
} from "../../mock/FakeImageAdapter";
import { FakeReversePixelMapper } from "../../mock/FakeReversePixelMapper";
import { testServiceContainer } from "../../testServiceContainer";

describe("RepageProxy class", () => {
  let sourceImage: FakeImageAdapter;
  let targetImage: FakeImageAdapter;
  let mapper: FakeReversePixelMapper;
  let resampler: ColorResampler;
  let processor: FakeDistortionProcessor;

  beforeEach(() => {
    sourceImage = createFakeImageAdapter(createFakeImage(10, 10));
    targetImage = createFakeImageAdapter(createFakeImage(10, 10));
    targetImage.getViewport().offset(1, 1);
    mapper = new FakeReversePixelMapper();
    resampler = testServiceContainer
      .resolve("ColorResamplerResolver")
      .resolve(sourceImage, mapper);
    processor = new FakeDistortionProcessor();
  });

  describe("process() method", () => {
    it("should change offset of image viewport if Point value was provided", async () => {
      const proxy = new RepageProxy(processor, [20, 30]);
      const resultImage = await proxy.process(targetImage, resampler);
      const vp = resultImage.getViewport();
      expect(vp.x1).toBe(20);
      expect(vp.y1).toBe(30);
    });

    it("should set image viewport if ViewportLiteral value was provided", async () => {
      const proxy = new RepageProxy(processor, {
        width: 50,
        height: 50,
        x: 5,
        y: 10,
      });
      const resultImage = await proxy.process(targetImage, resampler);
      const vp = resultImage.getViewport();
      expect(vp.x1).toBe(5);
      expect(vp.y1).toBe(10);
      expect(vp.x2).toBe(54);
      expect(vp.y2).toBe(59);
    });

    it("should reset target image offset to (0, 0) if no offset was specified in constructor", async () => {
      expect(targetImage.getViewport().x1).toBe(1);
      expect(targetImage.getViewport().y1).toBe(1);
      const proxy = new RepageProxy(processor);
      const resultImage = await proxy.process(targetImage, resampler);
      expect(resultImage.getViewport().x1).toBe(0);
      expect(resultImage.getViewport().y1).toBe(0);
    });
  });
});
