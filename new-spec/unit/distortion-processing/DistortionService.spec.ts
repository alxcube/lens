import { beforeEach, describe, expect, it } from "vitest";
import {
  DistortionService,
  InterpolationMethod,
  isImageAdapter,
  isReversePixelMapper,
  serviceContainer,
  VirtualPixelMethod,
} from "../../../new-src";
import type { FakeImage } from "../../mock/FakeImage";
import { createFakeImage } from "../../mock/FakeImage";
import {
  createFakeImageAdapter,
  FakeImageAdapter,
} from "../../mock/FakeImageAdapter";
import { FakeReversePixelMapper } from "../../mock/FakeReversePixelMapper";
// Import test container for side effect -- adding fake image adapter and reverse pixel mapper factories in pools
import "../../testServiceContainer";

describe("DistortionService class", () => {
  let image: FakeImage;
  let imageAdapter: FakeImageAdapter;
  let reversePixelMapper: FakeReversePixelMapper;
  let service: DistortionService;
  beforeEach(() => {
    image = createFakeImage(100, 100);
    imageAdapter = createFakeImageAdapter(image);
    reversePixelMapper = new FakeReversePixelMapper();
    service = serviceContainer.resolve("DistortionService");
  });

  describe("distort() method", () => {
    it("should accept image resource, distortion name, distortion arguments and return promise of DistortionResult", async () => {
      const result = await service.distort(
        image,
        "test-reverse-pixel-mapper",
        []
      );
      expect(isImageAdapter(result.image)).toBe(true);
      expect(isReversePixelMapper(result.distortion)).toBe(true);
      expect(result.startTimestamp).toBeTypeOf("number");
      expect(result.endTimestamp).toBeTypeOf("number");
      expect(result.duration).toBeTypeOf("number");
    });

    it("should accept image adapter as first argument", async () => {
      const result = await service.distort(
        imageAdapter,
        "test-reverse-pixel-mapper",
        []
      );
      expect(result).toBeDefined();
    });

    it("should accept ReversePixelMapper instance instead distortion name and arguments", async () => {
      const result = await service.distort(image, reversePixelMapper);
      expect(result.distortion).toBe(reversePixelMapper);
    });

    it("should set image adapter options if corresponding options was passed", async () => {
      expect(imageAdapter.getBackgroundColor()).toEqual([0, 0, 0, 0]);
      expect(imageAdapter.getVirtualPixelMethod()).toBe(
        VirtualPixelMethod.TRANSPARENT
      );
      expect(imageAdapter.getInterpolationMethod()).toBe(
        InterpolationMethod.AVERAGE
      );
      expect(imageAdapter.getViewport().x1).toBe(0);
      expect(imageAdapter.getViewport().y1).toBe(0);

      await service.distort(imageAdapter, "test-reverse-pixel-mapper", [], {
        imageViewportOffset: [10, 10],
        imageVirtualPixelMethod: VirtualPixelMethod.BLACK,
        imageInterpolationMethod: InterpolationMethod.INTEGER,
        imageBackgroundColor: [255, 255, 255, 255],
      });

      expect(imageAdapter.getBackgroundColor()).toEqual([255, 255, 255, 255]);
      expect(imageAdapter.getVirtualPixelMethod()).toBe(
        VirtualPixelMethod.BLACK
      );
      expect(imageAdapter.getInterpolationMethod()).toBe(
        InterpolationMethod.INTEGER
      );
      expect(imageAdapter.getViewport().x1).toBe(10);
      expect(imageAdapter.getViewport().y1).toBe(10);
    });
  });
});
