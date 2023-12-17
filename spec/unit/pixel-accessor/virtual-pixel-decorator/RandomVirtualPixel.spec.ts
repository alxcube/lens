import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  AbstractVirtualPixelDecorator,
  type Color,
  RandomVirtualPixel,
} from "../../../../src";
import { createFakeImage } from "../../../mock/FakeImage";
import {
  createFakeImageAdapter,
  type FakeImageAdapter,
} from "../../../mock/FakeImageAdapter";

describe("RandomVirtualPixel class", () => {
  let adapter: FakeImageAdapter;
  let virtualPixel: RandomVirtualPixel<FakeImageAdapter>;
  const width = 10;
  const height = 10;

  beforeEach(() => {
    adapter = createFakeImageAdapter(createFakeImage(width, height));
    virtualPixel = new RandomVirtualPixel<FakeImageAdapter>(adapter);
  });

  it("should be instanceof AbstractVirtualPixelDecorator", () => {
    expect(virtualPixel).toBeInstanceOf(AbstractVirtualPixelDecorator);
  });

  describe("getPixelColor() method", () => {
    it("should call getPixelColor() with random viewport coordinates on adapter when given coordinates are out of image viewport", () => {
      const spy = vi
        .spyOn(adapter, "getPixelColor")
        // eslint-disable-next-line @typescript-eslint/ban-ts-comment
        // @ts-ignore
        .mockImplementation((x: number, y: number) => {
          if (x < 0 || x >= width || y < 0 || y >= height) {
            expect.fail("Coordinates outside viewport");
          }
          return [0, 0, 0, 0] as Color;
        });
      virtualPixel.getPixelColor(1, 1);
      expect(spy).toHaveBeenCalledWith(1, 1);

      spy.mockClear();
      virtualPixel.getPixelColor(-1, -1);
      expect(spy).toHaveBeenCalled();
    });
  });
});
