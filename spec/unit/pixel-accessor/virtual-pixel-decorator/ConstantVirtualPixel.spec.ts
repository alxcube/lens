import { beforeEach, describe, expect, it } from "vitest";
import {
  AbstractVirtualPixelDecorator,
  ConstantVirtualPixel,
} from "../../../../src";
import { createFakeImage } from "../../../mock/FakeImage";
import {
  createFakeImageAdapter,
  type FakeImageAdapter,
} from "../../../mock/FakeImageAdapter";

describe("ConstantVirtualPixel class", () => {
  let adapter: FakeImageAdapter;
  let virtualPixel: ConstantVirtualPixel<FakeImageAdapter>;
  const color = [255, 127, 63, 31] as const;

  beforeEach(() => {
    adapter = createFakeImageAdapter(createFakeImage(10, 10));
    virtualPixel = new ConstantVirtualPixel<FakeImageAdapter>(adapter, color);
  });

  it("should be instanceof AbstractVirtualPixelDecorator", () => {
    expect(virtualPixel).toBeInstanceOf(AbstractVirtualPixelDecorator);
  });

  describe("getPixelColor() method", () => {
    it("should return color, provided to constructor when given coordinates are out of image viewport", () => {
      const insideVp = virtualPixel.getPixelColor(0, 0);
      expect(insideVp).not.toEqual(color);
      const outsideVp = virtualPixel.getPixelColor(-1, -1);
      expect(outsideVp).toEqual(color);
    });
  });
});
