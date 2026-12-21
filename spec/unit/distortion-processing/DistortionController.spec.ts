import { beforeEach, describe, expect, it } from "vitest";
import {
  BaseDistortionProcessorFactory,
  type ColorResampler,
  DistortionController,
  isImageAdapter,
  ReversePixelMappingProcessor,
  Viewport,
} from "../../../src";
import { createFakeImage } from "../../mock/FakeImage";
import { createFakeImageAdapter } from "../../mock/FakeImageAdapter";
import type { FakeImageAdapter } from "../../mock/FakeImageAdapter";
import { FakeReversePixelMapper } from "../../mock/FakeReversePixelMapper";
import { testServiceContainer } from "../../testServiceContainer";

describe("DistortionController class", () => {
  let sourceImage: FakeImageAdapter;
  let mapper: FakeReversePixelMapper;
  let resampler: ColorResampler;
  let controller: DistortionController;
  beforeEach(() => {
    sourceImage = createFakeImageAdapter(createFakeImage(10, 10));
    mapper = new FakeReversePixelMapper();
    resampler = testServiceContainer
      .resolve("ColorResamplerResolver")
      .resolve(sourceImage, mapper);
    controller = new DistortionController(
      testServiceContainer.resolve("OutputViewportResolver"),
      testServiceContainer.resolve("DistortionProcessorFactory")
    );
  });

  describe("distort() method", () => {
    it("should return promise of ImageAdapter", async () => {
      expect(
        isImageAdapter(await controller.distort(sourceImage, mapper, resampler))
      ).toBe(true);
    });

    it("should use given processor factory instead of the registered one", async () => {
      const created: unknown[] = [];
      const factory = new BaseDistortionProcessorFactory((asyncTimeout) => {
        const processor = new ReversePixelMappingProcessor(asyncTimeout);
        created.push(processor);
        return processor;
      });
      const result = await controller.distort(
        sourceImage,
        mapper,
        resampler,
        {},
        factory
      );
      expect(isImageAdapter(result)).toBe(true);
      expect(created).toHaveLength(1);
    });

    it("should return image with specified viewport", async () => {
      const literal = { width: 40, height: 40, x: 15, y: 17 };
      const expectedViewport = Viewport.fromLiteral(literal);
      const resultImage = await controller.distort(
        sourceImage,
        mapper,
        resampler,
        { viewport: literal }
      );
      expect(resultImage.getViewport()).toEqual(expectedViewport);
    });

    it("should pass the unscaled output viewport to an output-viewport-aware mapper", async () => {
      const received: Viewport[] = [];
      const awareMapper = Object.assign(new FakeReversePixelMapper(), {
        setOutputViewport: (viewport: Viewport) => received.push(viewport),
      });
      const literal = { width: 20, height: 10, x: 15, y: 17 };
      await controller.distort(sourceImage, awareMapper, resampler, {
        viewport: literal,
        outputScaling: 2,
      });
      expect(received).toEqual([Viewport.fromLiteral(literal)]);
    });
  });
});
