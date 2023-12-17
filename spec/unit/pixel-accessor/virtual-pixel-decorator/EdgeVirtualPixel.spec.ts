import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  AbstractVirtualPixelDecorator,
  EdgeVirtualPixel,
} from "../../../../src";
import { createFakeImage } from "../../../mock/FakeImage";
import {
  createFakeImageAdapter,
  type FakeImageAdapter,
} from "../../../mock/FakeImageAdapter";

describe("EdgeVirtualPixel class", () => {
  let adapter: FakeImageAdapter;
  let virtualPixel: EdgeVirtualPixel<FakeImageAdapter>;
  const width = 10;
  const height = 10;

  beforeEach(() => {
    adapter = createFakeImageAdapter(createFakeImage(width, height));
    virtualPixel = new EdgeVirtualPixel<FakeImageAdapter>(adapter);
  });

  it("should be instanceof AbstractVirtualPixelDecorator", () => {
    expect(virtualPixel).toBeInstanceOf(AbstractVirtualPixelDecorator);
  });

  describe("getPixelColor() method", () => {
    it("should call getPixelColor() with closest edge coordinates on adapter when given coordinates are out of image viewport", () => {
      const spy = vi.spyOn(adapter, "getPixelColor");
      virtualPixel.getPixelColor(1, 1);
      expect(spy).toHaveBeenCalledWith(1, 1);

      spy.mockClear();
      virtualPixel.getPixelColor(-1, 1);
      expect(spy).toHaveBeenCalledWith(0, 1);

      spy.mockClear();
      virtualPixel.getPixelColor(width, 1);
      expect(spy).toHaveBeenCalledWith(width - 1, 1);

      spy.mockClear();
      virtualPixel.getPixelColor(1, -1);
      expect(spy).toHaveBeenCalledWith(1, 0);

      spy.mockClear();
      virtualPixel.getPixelColor(1, height);
      expect(spy).toHaveBeenCalledWith(1, height - 1);
    });
  });
});
