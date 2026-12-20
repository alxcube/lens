import { beforeEach, describe, expect, it } from "vitest";
import {
  BackgroundVirtualPixel,
  BaseVirtualPixelDecoratorApplicator,
  ConstantVirtualPixel,
  EdgeVirtualPixel,
  HorizontalTileEdgeVirtualPixel,
  HorizontalTileVirtualPixel,
  MirrorVirtualPixel,
  RandomVirtualPixel,
  TileVirtualPixel,
  VerticalTileEdgeVirtualPixel,
  VerticalTileVirtualPixel,
  VirtualPixelMethod,
} from "../../../src";
import { createFakeImage } from "../../mock/FakeImage";
import {
  createFakeImageAdapter,
  type FakeImageAdapter,
} from "../../mock/FakeImageAdapter";

describe("BaseVirtualPixelDecoratorApplicator class", () => {
  let image: FakeImageAdapter;
  let applicator: BaseVirtualPixelDecoratorApplicator;

  beforeEach(() => {
    image = createFakeImageAdapter(createFakeImage(10, 10));
    applicator = new BaseVirtualPixelDecoratorApplicator();
  });

  describe("decorate() method", () => {
    it("should return concrete decorators for corresponding VirtualPixelMethod enum values", () => {
      expect(
        applicator.decorate(image, VirtualPixelMethod.BACKGROUND)
      ).toBeInstanceOf(BackgroundVirtualPixel);
      expect(
        applicator.decorate(image, VirtualPixelMethod.EDGE)
      ).toBeInstanceOf(EdgeVirtualPixel);
      expect(
        applicator.decorate(image, VirtualPixelMethod.MIRROR)
      ).toBeInstanceOf(MirrorVirtualPixel);
      expect(
        applicator.decorate(image, VirtualPixelMethod.RANDOM)
      ).toBeInstanceOf(RandomVirtualPixel);
      expect(
        applicator.decorate(image, VirtualPixelMethod.TILE)
      ).toBeInstanceOf(TileVirtualPixel);
      expect(
        applicator.decorate(image, VirtualPixelMethod.TRANSPARENT)
      ).toBeInstanceOf(ConstantVirtualPixel);
      expect(
        applicator.decorate(image, VirtualPixelMethod.BLACK)
      ).toBeInstanceOf(ConstantVirtualPixel);
      expect(
        applicator.decorate(image, VirtualPixelMethod.GRAY)
      ).toBeInstanceOf(ConstantVirtualPixel);
      expect(
        applicator.decorate(image, VirtualPixelMethod.WHITE)
      ).toBeInstanceOf(ConstantVirtualPixel);
      expect(
        applicator.decorate(image, VirtualPixelMethod.HORIZONTAL_TILE)
      ).toBeInstanceOf(HorizontalTileVirtualPixel);
      expect(
        applicator.decorate(image, VirtualPixelMethod.VERTICAL_TILE)
      ).toBeInstanceOf(VerticalTileVirtualPixel);
      expect(
        applicator.decorate(image, VirtualPixelMethod.HORIZONTAL_TILE_EDGE)
      ).toBeInstanceOf(HorizontalTileEdgeVirtualPixel);
      expect(
        applicator.decorate(image, VirtualPixelMethod.VERTICAL_TILE_EDGE)
      ).toBeInstanceOf(VerticalTileEdgeVirtualPixel);
    });

    it.each([
      [VirtualPixelMethod.TRANSPARENT, [0, 0, 0, 0]],
      [VirtualPixelMethod.BLACK, [0, 0, 0, 255]],
      // IM: QuantumRange/2 (not rounded down in HDRI builds).
      [VirtualPixelMethod.GRAY, [127.5, 127.5, 127.5, 255]],
      [VirtualPixelMethod.WHITE, [255, 255, 255, 255]],
    ])(
      "should use ImageMagick constant color for method %i",
      (method, color) => {
        expect(
          applicator.decorate(image, method).getPixelColor(-1, -1)
        ).toEqual(color);
      }
    );

    it("should throw TypeError when passed non enum value", () => {
      // @ts-expect-error Testing error case
      expect(() => applicator.decorate(image, "Mirror")).toThrow(TypeError);
    });
  });
});
