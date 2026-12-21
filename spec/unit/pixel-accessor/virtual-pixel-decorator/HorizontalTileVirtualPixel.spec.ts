import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  AbstractVirtualPixelDecorator,
  HorizontalTileVirtualPixel,
} from "../../../../src";
import { createFakeImage } from "../../../mock/FakeImage";
import {
  createFakeImageAdapter,
  type FakeImageAdapter,
} from "../../../mock/FakeImageAdapter";

describe("HorizontalTileVirtualPixel class", () => {
  let adapter: FakeImageAdapter;
  let virtualPixel: HorizontalTileVirtualPixel<FakeImageAdapter>;
  const width = 10;
  const height = 10;

  beforeEach(() => {
    adapter = createFakeImageAdapter(createFakeImage(width, height));
    virtualPixel = new HorizontalTileVirtualPixel<FakeImageAdapter>(adapter);
  });

  it("should be instanceof AbstractVirtualPixelDecorator", () => {
    expect(virtualPixel).toBeInstanceOf(AbstractVirtualPixelDecorator);
  });

  describe("getPixelColor() method", () => {
    it("should call getBackgroundColor() on adapter when given Y is outside image viewport", () => {
      const spy = vi.spyOn(adapter, "getBackgroundColor");
      virtualPixel.getPixelColor(1, 1);
      expect(spy).not.toHaveBeenCalled();

      spy.mockClear();
      virtualPixel.getPixelColor(1, -1);
      expect(spy).toHaveBeenCalled();

      spy.mockClear();
      virtualPixel.getPixelColor(1, height);
      expect(spy).toHaveBeenCalled();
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
    let decorator: HorizontalTileVirtualPixel<FakeImageAdapter>;
    let decoratedAdapter: FakeImageAdapter;

    beforeEach(() => {
      decoratedAdapter = createFakeImageAdapter(createFakeImage(w, h));
      decorator = new HorizontalTileVirtualPixel<FakeImageAdapter>(
        decoratedAdapter
      );
    });

    it.each([
      [-1, 0, 9, 0],
      [10, 6, 0, 6],
      [-10, 3, 0, 3],
      [-23, 3, 7, 3],
      [25, 3, 5, 3],
    ])("tiles x: (%i, %i) reads (%i, %i)", (x, y, expectedX, expectedY) => {
      const spy = vi.spyOn(decoratedAdapter, "getPixelColor");
      decorator.getPixelColor(x, y);
      expect(spy).toHaveBeenCalledOnce();
      expect(spy).toHaveBeenCalledWith(expectedX, expectedY);
    });

    it.each([
      [-1, -1],
      [10, -1],
      [-1, 7],
      [10, 7],
      [3, -1],
      [3, 7],
      [-25, 100],
    ])("returns the background color at (%i, %i)", (x, y) => {
      const pixelSpy = vi.spyOn(decoratedAdapter, "getPixelColor");
      const backgroundSpy = vi.spyOn(decoratedAdapter, "getBackgroundColor");
      decorator.getPixelColor(x, y);
      expect(pixelSpy).not.toHaveBeenCalled();
      expect(backgroundSpy).toHaveBeenCalledOnce();
    });
  });
});
