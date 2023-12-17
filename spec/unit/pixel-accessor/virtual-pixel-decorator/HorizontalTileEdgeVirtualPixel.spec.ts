import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  AbstractVirtualPixelDecorator,
  HorizontalTileEdgeVirtualPixel,
} from "../../../../src";
import { createFakeImage } from "../../../mock/FakeImage";
import {
  createFakeImageAdapter,
  type FakeImageAdapter,
} from "../../../mock/FakeImageAdapter";

describe("HorizontalTileEdgeVirtualPixel class", () => {
  let adapter: FakeImageAdapter;
  let virtualPixel: HorizontalTileEdgeVirtualPixel<FakeImageAdapter>;
  const width = 10;
  const height = 10;

  beforeEach(() => {
    adapter = createFakeImageAdapter(createFakeImage(width, height));
    virtualPixel = new HorizontalTileEdgeVirtualPixel<FakeImageAdapter>(
      adapter
    );
  });

  it("should be instanceof AbstractVirtualPixelDecorator", () => {
    expect(virtualPixel).toBeInstanceOf(AbstractVirtualPixelDecorator);
  });

  describe("getPixelColor() method", () => {
    it("should call getPixelColor() with closest edge coordinates on adapter when given Y is outside image viewport", () => {
      const spy = vi.spyOn(adapter, "getPixelColor");
      virtualPixel.getPixelColor(1, 1);
      expect(spy).toHaveBeenCalledWith(1, 1);

      spy.mockClear();
      virtualPixel.getPixelColor(1, -1);
      expect(spy).toHaveBeenCalledWith(1, 0);

      spy.mockClear();
      virtualPixel.getPixelColor(1, height);
      expect(spy).toHaveBeenCalledWith(1, height - 1);
    });
  });

  it("should call getPixelColor() on adapter with correct X inside image viewport if Y is inside image viewport bounds and X is outside", () => {
    const spy = vi.spyOn(adapter, "getPixelColor");
    virtualPixel.getPixelColor(-1, 1);
    expect(spy).toHaveBeenCalledWith(width - 1, 1);

    spy.mockClear();
    virtualPixel.getPixelColor(width, 1);
    expect(spy).toHaveBeenCalledWith(0, 1);
  });
});
