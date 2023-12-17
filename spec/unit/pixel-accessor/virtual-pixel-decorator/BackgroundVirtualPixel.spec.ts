import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  AbstractVirtualPixelDecorator,
  BackgroundVirtualPixel,
} from "../../../../src";
import { createFakeImage } from "../../../mock/FakeImage";
import {
  createFakeImageAdapter,
  type FakeImageAdapter,
} from "../../../mock/FakeImageAdapter";

describe("BackgroundVirtualPixel class", () => {
  let adapter: FakeImageAdapter;
  let virtualPixel: BackgroundVirtualPixel<FakeImageAdapter>;

  beforeEach(() => {
    adapter = createFakeImageAdapter(createFakeImage(10, 10));
    virtualPixel = new BackgroundVirtualPixel<FakeImageAdapter>(adapter);
  });

  it("should be instanceof AbstractVirtualPixelDecorator", () => {
    expect(virtualPixel).toBeInstanceOf(AbstractVirtualPixelDecorator);
  });

  describe("getPixelColor() method", () => {
    it("should call getBackgroundColor() on adapter when given coordinates are out of image viewport", () => {
      const spy = vi.spyOn(adapter, "getBackgroundColor");
      virtualPixel.getPixelColor(0, 0);
      expect(spy).not.toHaveBeenCalled();
      virtualPixel.getPixelColor(-1, -1);
      expect(spy).toHaveBeenCalled();
    });
  });
});
