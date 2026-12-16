import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  AbstractVirtualPixelDecorator,
  VerticalTileEdgeVirtualPixel,
} from "../../../../src";
import { createFakeImage } from "../../../mock/FakeImage";
import {
  createFakeImageAdapter,
  type FakeImageAdapter,
} from "../../../mock/FakeImageAdapter";

describe("VerticalTileEdgeVirtualPixel class", () => {
  let adapter: FakeImageAdapter;
  let virtualPixel: VerticalTileEdgeVirtualPixel<FakeImageAdapter>;
  const width = 10;
  const height = 10;

  beforeEach(() => {
    adapter = createFakeImageAdapter(createFakeImage(width, height));
    virtualPixel = new VerticalTileEdgeVirtualPixel<FakeImageAdapter>(adapter);
  });

  it("should be instanceof AbstractVirtualPixelDecorator", () => {
    expect(virtualPixel).toBeInstanceOf(AbstractVirtualPixelDecorator);
  });

  describe("getPixelColor() method", () => {
    it("should call getPixelColor() with closest edge coordinates on adapter when given X is outside image viewport", () => {
      const spy = vi.spyOn(adapter, "getPixelColor");
      virtualPixel.getPixelColor(1, 1);
      expect(spy).toHaveBeenCalledWith(1, 1);

      spy.mockClear();
      virtualPixel.getPixelColor(-1, 1);
      expect(spy).toHaveBeenCalledWith(0, 1);

      spy.mockClear();
      virtualPixel.getPixelColor(width, 1);
      expect(spy).toHaveBeenCalledWith(width - 1, 1);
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

  describe("outside the image on both axes", () => {
    // Non-square image, so swapped axes are caught.
    const w = 10;
    const h = 7;
    let decorator: VerticalTileEdgeVirtualPixel<FakeImageAdapter>;
    let decoratedAdapter: FakeImageAdapter;

    beforeEach(() => {
      decoratedAdapter = createFakeImageAdapter(createFakeImage(w, h));
      decorator = new VerticalTileEdgeVirtualPixel<FakeImageAdapter>(
        decoratedAdapter
      );
    });

    it.each([
      // Corners.
      [-1, -1, 0, 6],
      [10, -1, 9, 6],
      [-1, 7, 0, 0],
      [10, 7, 9, 0],
      // Far outside: y keeps tiling, x stays clamped.
      [-5, -3, 0, 4],
      [-20, 10, 0, 3],
      [12, -8, 9, 6],
      [100, 19, 9, 5],
      [-1, -7, 0, 0],
      [10, 14, 9, 0],
    ])(
      "clamps x, tiles y: (%i, %i) reads (%i, %i)",
      (x, y, expectedX, expectedY) => {
        const spy = vi.spyOn(decoratedAdapter, "getPixelColor");
        decorator.getPixelColor(x, y);
        expect(spy).toHaveBeenCalledOnce();
        expect(spy).toHaveBeenCalledWith(expectedX, expectedY);
      }
    );
  });
});
