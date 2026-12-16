import { beforeEach, describe, expect, it } from "vitest";
import {
  Affine,
  Barrel,
  BilinearForward,
  Cylinder2Plane,
  DePolar,
  Distortion,
  DistortionService,
  InvalidArgumentsLength,
  isImageAdapter,
  isReversePixelMapper,
  Plane2Cylinder,
  Polar,
  Polynomial,
  serviceContainer,
  Shepards,
} from "../../../src";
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
      expect(imageAdapter.getViewport().x1).toBe(0);
      expect(imageAdapter.getViewport().y1).toBe(0);

      await service.distort(imageAdapter, "test-reverse-pixel-mapper", [], {
        imageViewportOffset: [10, 10],
        imageBackgroundColor: "#fff",
      });

      expect(imageAdapter.getBackgroundColor()).toEqual([255, 255, 255, 255]);
      // Not a best-fit distortion: as in IM, the offset isn't applied to the
      // source lookups, only to the mapper's coefficients.
      expect(imageAdapter.getViewport().x1).toBe(0);
      expect(imageAdapter.getViewport().y1).toBe(0);
    });

    it("should apply imageViewportOffset to the source image only in a best-fit distortion", async () => {
      await service.distort(
        imageAdapter,
        Distortion.SCALE_ROTATE_TRANSLATE,
        [45],
        {
          imageViewportOffset: [10, 10],
          viewport: { x: 0, y: 0, width: 10, height: 10 },
        }
      );
      expect(imageAdapter.getViewport().x1).toBe(0);

      await service.distort(
        imageAdapter,
        Distortion.SCALE_ROTATE_TRANSLATE,
        [45],
        {
          imageViewportOffset: [10, 10],
          viewport: "bestFit",
        }
      );
      expect(imageAdapter.getViewport().x1).toBe(10);
      expect(imageAdapter.getViewport().y1).toBe(10);
    });

    it("should treat an offset set on the adapter like imageViewportOffset and restore it afterwards", async () => {
      imageAdapter.getViewport().offset(10, 10);
      const result = await service.distort(
        imageAdapter,
        Distortion.SCALE_ROTATE_TRANSLATE,
        [45]
      );
      // the mapper saw the offset (default centre (60, 60))...
      const matrix = (result.distortion as Affine).matrix;
      expect(matrix[2]).toBeCloseTo(60 - 120 * Math.SQRT1_2, 10);
      // ...the output starts at the origin, as IM -distort...
      expect(result.image.getViewport().x1).toBe(0);
      // ...and the adapter keeps its offset.
      expect(imageAdapter.getViewport().x1).toBe(10);
      expect(imageAdapter.getViewport().y1).toBe(10);
    });

    it("should start the source output viewport at the origin when imageViewportOffset is given without best fit", async () => {
      const result = await service.distort(
        imageAdapter,
        Distortion.SCALE_ROTATE_TRANSLATE,
        [45],
        { imageViewportOffset: [10, 10] }
      );
      expect(result.image.getViewport().x1).toBe(0);
      expect(result.image.getViewport().y1).toBe(0);
    });

    it("should pass viewport with imageViewportOffset applied to the reverse pixel mapper factory", async () => {
      // SRT default centre is the source viewport centre: (60, 60) with offset.
      const result = await service.distort(
        imageAdapter,
        Distortion.SCALE_ROTATE_TRANSLATE,
        [45],
        { imageViewportOffset: [10, 10] }
      );
      expect(result.distortion).toBeInstanceOf(Affine);
      const matrix = (result.distortion as Affine).matrix;
      expect(matrix[2]).toBeCloseTo(60 - 120 * Math.SQRT1_2, 10);
      expect(matrix[5]).toBeCloseTo(60, 10);
    });

    it("should leave user-supplied image adapter unchanged when the reverse pixel mapper can't be created", async () => {
      await expect(
        service.distort(
          imageAdapter,
          Distortion.SCALE_ROTATE_TRANSLATE,
          [] as unknown as [number],
          { imageViewportOffset: [10, 10], imageBackgroundColor: "#fff" }
        )
      ).rejects.toThrowError(InvalidArgumentsLength);

      expect(imageAdapter.getViewport().x1).toBe(0);
      expect(imageAdapter.getViewport().y1).toBe(0);
      expect(imageAdapter.getBackgroundColor()).toEqual([0, 0, 0, 0]);
    });

    it('should resolve "SRT" alias to the same mapping as "ScaleRotateTranslate"', async () => {
      const srt = await service.distort(image, "SRT", [45]);
      const full = await service.distort(image, "ScaleRotateTranslate", [45]);
      expect(srt.distortion).toBeInstanceOf(Affine);
      expect((srt.distortion as Affine).matrix).toEqual(
        (full.distortion as Affine).matrix
      );
    });

    it("should resolve Bilinear distortions and keep source viewport with bestFit", async () => {
      const cps = [
        0, 0, 5, 0, 100, 0, 90, 10, 100, 100, 100, 90, 0, 100, 0, 95,
      ];
      const forward = await service.distort(
        image,
        Distortion.BILINEAR_FORWARD,
        cps,
        { viewport: "bestFit" }
      );
      expect(forward.distortion).toBeInstanceOf(BilinearForward);
      expect(forward.image.getViewport().getWidth()).toBe(100);
      expect(forward.image.getViewport().getHeight()).toBe(100);
      const reverse = await service.distort(
        image,
        Distortion.BILINEAR_REVERSE,
        cps
      );
      expect(reverse.distortion).toBeInstanceOf(Polynomial);
    });

    it("should resolve Barrel distortions, keep source viewport with bestFit and centre on the offset image", async () => {
      const barrel = await service.distort(
        image,
        Distortion.BARREL,
        [0.1, 0, 0],
        {
          viewport: "bestFit",
          imageViewportOffset: [10, 5],
        }
      );
      expect(barrel.distortion).toBeInstanceOf(Barrel);
      expect((barrel.distortion as Barrel).inverse).toBe(false);
      expect((barrel.distortion as Barrel).coeffs.slice(8)).toEqual([60, 55]);
      // IM has no best fit for Barrel: source size at the origin, and the
      // offset only moves the default centre.
      expect(barrel.image.getViewport().x1).toBe(0);
      expect(barrel.image.getViewport().getWidth()).toBe(100);
      const inverse = await service.distort(
        image,
        Distortion.BARREL_INVERSE,
        [0.1, 0, 0]
      );
      expect((inverse.distortion as Barrel).inverse).toBe(true);
    });

    it("should resolve Polar and DePolar distortions with their best-fit viewports", async () => {
      // 100x100 image: Rmax 0 is the closest edge, 50.
      const polar = await service.distort(image, Distortion.POLAR, [0], {
        viewport: "bestFit",
      });
      expect(polar.distortion).toBeInstanceOf(Polar);
      const polarViewport = polar.image.getViewport();
      // fewer than 2 arguments: centred at the origin, as in IM
      expect([polarViewport.x1, polarViewport.getWidth()]).toEqual([-51, 102]);
      const dePolar = await service.distort(image, Distortion.DE_POLAR, [0], {
        viewport: "bestFit",
        imageViewportOffset: [10, 5],
      });
      expect(dePolar.distortion).toBeInstanceOf(DePolar);
      const dePolarViewport = dePolar.image.getViewport();
      // ceil(50 * 2PI / 2) x 50 at (0, 0)
      expect([
        dePolarViewport.x1,
        dePolarViewport.y1,
        dePolarViewport.getWidth(),
        dePolarViewport.getHeight(),
      ]).toEqual([0, 0, 158, 50]);
    });

    it("should resolve Cylinder2Plane and Plane2Cylinder distortions with their best-fit viewports", async () => {
      // 100x100 image, 90 degrees
      const c2p = await service.distort(
        image,
        Distortion.CYLINDER_TO_PLANE,
        [90],
        {
          viewport: "bestFit",
        }
      );
      expect(c2p.distortion).toBeInstanceOf(Cylinder2Plane);
      const c2pViewport = c2p.image.getViewport();
      // ceil(2 * (100 / (PI/2)) * tan(45)) x ceil(100 / cos(45)) at (0, 0)
      expect([
        c2pViewport.x1,
        c2pViewport.y1,
        c2pViewport.getWidth(),
        c2pViewport.getHeight(),
      ]).toEqual([0, 0, 128, 142]);
      const p2c = await service.distort(
        image,
        Distortion.PLANE_TO_CYLINDER,
        [90],
        {
          viewport: "bestFit",
        }
      );
      expect(p2c.distortion).toBeInstanceOf(Plane2Cylinder);
      const p2cViewport = p2c.image.getViewport();
      // ceil(PI/2 * 50) x 100 at (0, 0)
      expect([
        p2cViewport.x1,
        p2cViewport.y1,
        p2cViewport.getWidth(),
        p2cViewport.getHeight(),
      ]).toEqual([0, 0, 79, 100]);
    });

    it("should resolve Shepards distortion without a best-fit viewport", async () => {
      const result = await service.distort(
        image,
        Distortion.SHEPARDS,
        [10, 10, 20, 20, 50, 50, 50, 50],
        { viewport: "bestFit" }
      );
      expect(result.distortion).toBeInstanceOf(Shepards);
      expect((result.distortion as Shepards).power).toBe(2);
      const viewport = result.image.getViewport();
      // No best fit (as IM): the source viewport.
      expect([
        viewport.x1,
        viewport.y1,
        viewport.getWidth(),
        viewport.getHeight(),
      ]).toEqual([0, 0, 100, 100]);
    });

    it("should use a Shepards instance with a custom power", async () => {
      const shepards = new Shepards([10, 10, 20, 20, 50, 50, 50, 50], 3);
      const result = await service.distort(image, shepards);
      expect(result.distortion).toBe(shepards);
    });
  });
});
