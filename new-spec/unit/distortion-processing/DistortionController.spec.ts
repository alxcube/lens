import { beforeEach, describe, expect, it } from "vitest";
import {
  type ColorResampler,
  DistortionController,
  isImageAdapter,
  Viewport,
} from "../../../new-src";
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
  });
});
