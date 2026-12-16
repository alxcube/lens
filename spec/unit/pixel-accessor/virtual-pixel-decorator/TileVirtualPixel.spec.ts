import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  AbstractVirtualPixelDecorator,
  TileVirtualPixel,
} from "../../../../src";
import { createFakeImage } from "../../../mock/FakeImage";
import {
  createFakeImageAdapter,
  type FakeImageAdapter,
} from "../../../mock/FakeImageAdapter";

describe("TileVirtualPixel class", () => {
  let adapter: FakeImageAdapter;
  let virtualPixel: TileVirtualPixel<FakeImageAdapter>;
  const width = 10;
  const height = 10;

  beforeEach(() => {
    adapter = createFakeImageAdapter(createFakeImage(width, height));
    virtualPixel = new TileVirtualPixel<FakeImageAdapter>(adapter);
  });

  it("should be instanceof AbstractVirtualPixelDecorator", () => {
    expect(virtualPixel).toBeInstanceOf(AbstractVirtualPixelDecorator);
  });

  describe("getPixelColor() method", () => {
    it("should call getPixelColor() with tile coordinates on adapter when given coordinates are out of image viewport", () => {
      const spy = vi.spyOn(adapter, "getPixelColor");
      virtualPixel.getPixelColor(1, 1);
      expect(spy).toHaveBeenCalledWith(1, 1);

      spy.mockClear();
      virtualPixel.getPixelColor(-1, 1);
      expect(spy).toHaveBeenCalledWith(width - 1, 1);

      spy.mockClear();
      virtualPixel.getPixelColor(width, 1);
      expect(spy).toHaveBeenCalledWith(0, 1);

      spy.mockClear();
      virtualPixel.getPixelColor(1, -1);
      expect(spy).toHaveBeenCalledWith(1, height - 1);

      spy.mockClear();
      virtualPixel.getPixelColor(1, height);
      expect(spy).toHaveBeenCalledWith(1, 0);

      spy.mockClear();
      virtualPixel.getPixelColor(1, height * 2);
      expect(spy).toHaveBeenCalledWith(1, 0);

      spy.mockClear();
      virtualPixel.getPixelColor(width * 2, 1);
      expect(spy).toHaveBeenCalledWith(0, 1);
    });
  });

  describe("outside the image on both axes", () => {
    // Non-square image, so swapped axes are caught.
    const w = 10;
    const h = 7;
    let decorator: TileVirtualPixel<FakeImageAdapter>;
    let decoratedAdapter: FakeImageAdapter;

    beforeEach(() => {
      decoratedAdapter = createFakeImageAdapter(createFakeImage(w, h));
      decorator = new TileVirtualPixel<FakeImageAdapter>(decoratedAdapter);
    });

    it.each([
      [-1, -1, 9, 6],
      [10, -1, 0, 6],
      [-1, 7, 9, 0],
      [10, 7, 0, 0],
      [-10, -7, 0, 0],
      [-11, -8, 9, 6],
      [20, 14, 0, 0],
      [-23, 30, 7, 2],
    ])(
      "tiles x and y: (%i, %i) reads (%i, %i)",
      (x, y, expectedX, expectedY) => {
        const spy = vi.spyOn(decoratedAdapter, "getPixelColor");
        decorator.getPixelColor(x, y);
        expect(spy).toHaveBeenCalledOnce();
        expect(spy).toHaveBeenCalledWith(expectedX, expectedY);
      }
    );
  });
});
