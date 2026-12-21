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

  describe("outside the image on both axes", () => {
    // Non-square image, so swapped axes are caught.
    const w = 10;
    const h = 7;
    let decorator: HorizontalTileEdgeVirtualPixel<FakeImageAdapter>;
    let decoratedAdapter: FakeImageAdapter;

    beforeEach(() => {
      decoratedAdapter = createFakeImageAdapter(createFakeImage(w, h));
      decorator = new HorizontalTileEdgeVirtualPixel<FakeImageAdapter>(
        decoratedAdapter
      );
    });

    it.each([
      // Corners.
      [-1, -1, 9, 0],
      [10, -1, 0, 0],
      [-1, 7, 9, 6],
      [10, 7, 0, 6],
      // Far outside: x keeps tiling, y stays clamped.
      [-3, -5, 7, 0],
      [13, -20, 3, 0],
      [-11, 9, 9, 6],
      [25, 100, 5, 6],
      [-10, -1, 0, 0],
      [20, 7, 0, 6],
    ])(
      "tiles x, clamps y: (%i, %i) reads (%i, %i)",
      (x, y, expectedX, expectedY) => {
        const spy = vi.spyOn(decoratedAdapter, "getPixelColor");
        decorator.getPixelColor(x, y);
        expect(spy).toHaveBeenCalledOnce();
        expect(spy).toHaveBeenCalledWith(expectedX, expectedY);
      }
    );
  });
});
