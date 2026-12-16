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

  describe("outside the image on both axes", () => {
    // Non-square image, so swapped axes are caught.
    const w = 10;
    const h = 7;
    let decorator: VerticalTileVirtualPixel<FakeImageAdapter>;
    let decoratedAdapter: FakeImageAdapter;

    beforeEach(() => {
      decoratedAdapter = createFakeImageAdapter(createFakeImage(w, h));
      decorator = new VerticalTileVirtualPixel<FakeImageAdapter>(
        decoratedAdapter
      );
    });

    it.each([
      [0, -1, 0, 6],
      [9, 7, 9, 0],
      [3, -7, 3, 0],
      [3, -16, 3, 5],
      [3, 16, 3, 2],
    ])("tiles y: (%i, %i) reads (%i, %i)", (x, y, expectedX, expectedY) => {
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
      [-1, 3],
      [10, 3],
      [100, -25],
    ])("returns the background color at (%i, %i)", (x, y) => {
      const pixelSpy = vi.spyOn(decoratedAdapter, "getPixelColor");
      const backgroundSpy = vi.spyOn(decoratedAdapter, "getBackgroundColor");
      decorator.getPixelColor(x, y);
      expect(pixelSpy).not.toHaveBeenCalled();
      expect(backgroundSpy).toHaveBeenCalledOnce();
    });
  });
});
