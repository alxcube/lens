import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  DistortionService,
  InvalidArgumentsLength,
  isImageAdapter,
  isReversePixelMapper,
  serviceContainer,
} from "../../../src";
import type { ReversePixelMapperFactory } from "../../../src";
import type { FakeImage } from "../../mock/FakeImage";
import { createFakeImage } from "../../mock/FakeImage";
import {
  createFakeImageAdapter,
  FakeImageAdapter,
} from "../../mock/FakeImageAdapter";
import { FakeReversePixelMapper } from "../../mock/FakeReversePixelMapper";
// Test container adds fake image adapter and reverse pixel mapper factories in pools
import { TEST_REVERSE_PIXEL_MAPPER_FACTORY } from "../../testServiceContainer";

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
      expect(imageAdapter.getViewport().x1).toBe(0);
      expect(imageAdapter.getViewport().y1).toBe(0);

      await service.distort(imageAdapter, "test-reverse-pixel-mapper", [], {
        imageViewportOffset: [10, 10],
        imageBackgroundColor: "#fff",
      });

      expect(imageAdapter.getBackgroundColor()).toEqual([255, 255, 255, 255]);
      expect(imageAdapter.getViewport().x1).toBe(10);
      expect(imageAdapter.getViewport().y1).toBe(10);
    });

    describe("imageViewportOffset and the reverse pixel mapper factory", () => {
      afterEach(() => {
        vi.restoreAllMocks();
      });

      function spyOnFactoryCreate() {
        return vi.spyOn(
          serviceContainer
            .resolve("ReversePixelMapperFactoriesPool")
            .get(
              TEST_REVERSE_PIXEL_MAPPER_FACTORY
            ) as ReversePixelMapperFactory,
          "create"
        );
      }

      it("should pass viewport with imageViewportOffset applied to the reverse pixel mapper factory", async () => {
        let factoryViewport: [number, number] | undefined;
        spyOnFactoryCreate().mockImplementation((_args, viewport) => {
          factoryViewport = [viewport.x1, viewport.y1];
          return new FakeReversePixelMapper();
        });

        await service.distort(
          imageAdapter,
          TEST_REVERSE_PIXEL_MAPPER_FACTORY,
          [],
          {
            imageViewportOffset: [10, 10],
          }
        );

        expect(factoryViewport).toEqual([10, 10]);
        expect(imageAdapter.getViewport().x1).toBe(10);
        expect(imageAdapter.getViewport().y1).toBe(10);
      });

      it("should leave user-supplied image adapter unchanged when the reverse pixel mapper can't be created", async () => {
        spyOnFactoryCreate().mockImplementation(() => {
          throw new InvalidArgumentsLength("test");
        });

        await expect(
          service.distort(imageAdapter, TEST_REVERSE_PIXEL_MAPPER_FACTORY, [], {
            imageViewportOffset: [10, 10],
            imageBackgroundColor: "#fff",
          })
        ).rejects.toThrowError(InvalidArgumentsLength);

        expect(imageAdapter.getViewport().x1).toBe(0);
        expect(imageAdapter.getViewport().y1).toBe(0);
        expect(imageAdapter.getBackgroundColor()).toEqual([0, 0, 0, 0]);
      });
    });
  });
});
