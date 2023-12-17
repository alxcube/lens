import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  AbstractVirtualPixelDecorator,
  VerticalTileVirtualPixel,
} from "../../../../src";
import { createFakeImage } from "../../../mock/FakeImage";
import {
  createFakeImageAdapter,
  type FakeImageAdapter,
} from "../../../mock/FakeImageAdapter";

describe("VerticalTileVirtualPixel class", () => {
  let adapter: FakeImageAdapter;
  let virtualPixel: VerticalTileVirtualPixel<FakeImageAdapter>;
  const width = 10;
  const height = 10;

  beforeEach(() => {
    adapter = createFakeImageAdapter(createFakeImage(width, height));
    virtualPixel = new VerticalTileVirtualPixel<FakeImageAdapter>(adapter);
  });

  it("should be instanceof AbstractVirtualPixelDecorator", () => {
    expect(virtualPixel).toBeInstanceOf(AbstractVirtualPixelDecorator);
  });

  describe("getPixelColor() method", () => {
    it("should call getBackgroundColor() on adapter when given X is outside image viewport", () => {
      const spy = vi.spyOn(adapter, "getBackgroundColor");
      virtualPixel.getPixelColor(1, 1);
      expect(spy).not.toHaveBeenCalled();

      spy.mockClear();
      virtualPixel.getPixelColor(-1, 1);
      expect(spy).toHaveBeenCalled();

      spy.mockClear();
      virtualPixel.getPixelColor(width, 1);
      expect(spy).toHaveBeenCalled();
    });
  });

  it("should call getPixelColor() on adapter with correct Y inside image viewport if X is inside image viewport bounds and Y is outside", () => {
    const spy = vi.spyOn(adapter, "getPixelColor");
    virtualPixel.getPixelColor(1, -1);
    expect(spy).toHaveBeenCalledWith(1, height - 1);

    spy.mockClear();
    virtualPixel.getPixelColor(1, height);
    expect(spy).toHaveBeenCalledWith(1, 0);
  });
});
