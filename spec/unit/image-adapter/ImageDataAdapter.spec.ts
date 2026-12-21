import { beforeEach, describe, expect, it } from "vitest";
import {
  isBulkRgbaAccessor,
  distort,
  ImageDataAdapter,
  type ImageDataLike,
  isImageDataLike,
  serviceContainer,
  Viewport,
} from "../../../src";

function makeImageData(
  width: number,
  height: number,
  pixels: number[][],
  ArrayType: typeof Uint8ClampedArray | typeof Uint8Array = Uint8ClampedArray
): ImageDataLike {
  const data = new ArrayType(width * height * 4);
  pixels.forEach((pixel, i) => data.set(pixel, i * 4));
  return { width, height, data };
}

describe("isImageDataLike() function", () => {
  it("should return true for { width, height, data } with RGBA data of matching length", () => {
    expect(isImageDataLike(makeImageData(2, 1, []))).toBe(true);
    expect(isImageDataLike(makeImageData(2, 1, [], Uint8Array))).toBe(true);
  });

  it("should return true for Node.js Buffer data", () => {
    expect(
      isImageDataLike({ width: 1, height: 1, data: Buffer.alloc(4) })
    ).toBe(true);
  });

  it("should return false for wrong data length, type or dimensions", () => {
    expect(
      isImageDataLike({ width: 2, height: 2, data: new Uint8Array(4) })
    ).toBe(false);
    expect(
      isImageDataLike({ width: 1, height: 1, data: new Float32Array(4) })
    ).toBe(false);
    expect(isImageDataLike({ width: 1, height: 1, data: [0, 0, 0, 0] })).toBe(
      false
    );
    expect(
      isImageDataLike({ width: 0, height: 0, data: new Uint8Array(0) })
    ).toBe(false);
    expect(
      isImageDataLike({ width: 0.5, height: 8, data: new Uint8Array(16) })
    ).toBe(false);
  });

  it("should return false for non-objects and objects without data", () => {
    expect(isImageDataLike(null)).toBe(false);
    expect(isImageDataLike(undefined)).toBe(false);
    expect(isImageDataLike(42)).toBe(false);
    expect(isImageDataLike({ width: 1, height: 1 })).toBe(false);
  });
});

describe("ImageDataAdapter class", () => {
  let imageData: ImageDataLike;
  let adapter: ImageDataAdapter;

  beforeEach(() => {
    imageData = makeImageData(2, 2, [
      [255, 0, 0, 255],
      [0, 255, 0, 255],
      [0, 0, 255, 255],
      [255, 255, 255, 0],
    ]);
    adapter = new ImageDataAdapter(imageData);
  });

  describe("constructor", () => {
    it("should take size and default viewport from image data", () => {
      expect(adapter.width).toBe(2);
      expect(adapter.height).toBe(2);
      expect(adapter.getViewport()).toEqual(new Viewport(0, 0, 1, 1));
      expect(adapter.getQuantumRange()).toBe(255);
    });

    it("should throw TypeError when given invalid image data", () => {
      expect(
        () =>
          new ImageDataAdapter({
            width: 2,
            height: 2,
            data: new Uint8Array(3),
          })
      ).toThrow(TypeError);
    });
  });

  describe("createBlank() static method", () => {
    it("should create transparent image of given size", () => {
      const blank = ImageDataAdapter.createBlank(3, 2);
      expect(blank.width).toBe(3);
      expect(blank.height).toBe(2);
      expect(blank.getResource().data).toEqual(new Uint8ClampedArray(24));
    });
  });

  describe("getPixelColor() method", () => {
    it("should return pixel color", () => {
      expect(adapter.getPixelColor(1, 0)).toEqual([0, 255, 0, 255]);
      expect(adapter.getPixelColor(0, 1)).toEqual([0, 0, 255, 255]);
    });
  });

  describe("setPixelColor() method", () => {
    it("should write pixel color directly into resource data", () => {
      adapter.setPixelColor(1, 1, [10, 20, 30, 40]);
      expect(Array.from(imageData.data.slice(12))).toEqual([10, 20, 30, 40]);
    });

    it("should clamp and round values like Uint8ClampedArray for Uint8Array data", () => {
      const data = makeImageData(1, 1, [], Uint8Array);
      const uint8Adapter = new ImageDataAdapter(data);
      uint8Adapter.setPixelColor(0, 0, [-5, 300, 10.6, 2.5]);
      expect(Array.from(data.data)).toEqual([0, 255, 11, 2]);
    });
  });

  describe("readRgba() method", () => {
    it("should implement BulkRgbaAccessor", () => {
      expect(isBulkRgbaAccessor(adapter)).toBe(true);
    });

    it("should return the resource's own data array", () => {
      expect(adapter.readRgba()).toBe(imageData.data);
    });
  });

  describe("writeRgba() method", () => {
    it("should copy given bytes into the resource's data", () => {
      const rgba = new Uint8Array(16).map((_, i) => i * 10);
      adapter.writeRgba(rgba);
      expect(Array.from(imageData.data)).toEqual(Array.from(rgba));
      expect(imageData.data).not.toBe(rgba);
    });

    it("should throw RangeError when given wrong number of bytes", () => {
      expect(() => adapter.writeRgba(new Uint8Array(12))).toThrow(RangeError);
    });
  });

  describe("getAverageColor() method", () => {
    it("should return alpha-weighted average color", () => {
      expect(adapter.getAverageColor()).toEqual([85, 85, 85, 191.25]);
    });

    it("should return transparent black for fully transparent image", () => {
      expect(ImageDataAdapter.createBlank(2, 2).getAverageColor()).toEqual([
        0, 0, 0, 0,
      ]);
    });
  });

  describe("getBlank() method", () => {
    it("should return blank image of the same kind with given viewport", () => {
      const viewport = new Viewport(-1, -1, 2, 3);
      const blank = adapter.getBlank(viewport);
      expect(blank).toBeInstanceOf(ImageDataAdapter);
      expect(blank.width).toBe(4);
      expect(blank.height).toBe(5);
      expect(blank.getViewport()).toBe(viewport);
      expect(blank.getResource().data).toBeInstanceOf(Uint8ClampedArray);
    });

    it("should use plain Uint8Array for Uint8Array (and Buffer) data", () => {
      const bufferAdapter = new ImageDataAdapter({
        width: 1,
        height: 1,
        data: Buffer.alloc(4),
      });
      const data = bufferAdapter
        .getBlank(new Viewport(0, 0, 1, 1))
        .getResource().data;
      expect(data).toBeInstanceOf(Uint8Array);
      expect(Buffer.isBuffer(data)).toBe(false);
    });

    it("should copy background color", () => {
      adapter.setBackgroundColor([1, 2, 3, 4]);
      expect(
        adapter.getBlank(new Viewport(0, 0, 1, 1)).getBackgroundColor()
      ).toEqual([1, 2, 3, 4]);
    });
  });

  describe("scale() method", () => {
    it("should average N x N blocks with alpha weighting when scaling down by integer factor", () => {
      const scaled = adapter.scale(0.5);
      expect(scaled.width).toBe(1);
      expect(scaled.height).toBe(1);
      expect(scaled.getPixelColor(0, 0)).toEqual([85, 85, 85, 191]);
    });

    it("should scale viewport", () => {
      const big = ImageDataAdapter.createBlank(8, 4);
      big.setViewport(new Viewport(-4, 2, 3, 5));
      const expected = big.getViewport().clone();
      expected.scale(0.25);
      const scaled = big.scale(0.25);
      expect(scaled.getViewport()).toEqual(expected);
      expect(scaled.width).toBe(2);
      expect(scaled.height).toBe(1);
    });

    it("should handle non-integer factors by area averaging", () => {
      const row = new ImageDataAdapter(
        makeImageData(3, 1, [
          [0, 0, 0, 255],
          [90, 90, 90, 255],
          [180, 180, 180, 255],
        ])
      );
      const scaled = row.scale(2 / 3);
      expect(scaled.width).toBe(2);
      // pixel 0 covers source [0, 1.5): 0 * 1 + 90 * 0.5 -> 30
      expect(scaled.getPixelColor(0, 0)).toEqual([30, 30, 30, 255]);
      // pixel 1 covers source [1.5, 3): 90 * 0.5 + 180 * 1 -> 150
      expect(scaled.getPixelColor(1, 0)).toEqual([150, 150, 150, 255]);
    });
  });

  describe("getResource() method", () => {
    it("should return given image data", () => {
      expect(adapter.getResource()).toBe(imageData);
    });
  });

  describe("commit() method", () => {
    it("should not change data", () => {
      const before = Array.from(imageData.data);
      adapter.commit();
      expect(Array.from(imageData.data)).toEqual(before);
    });
  });
});

describe("ImageDataAdapter with distort()", () => {
  it("should be resolved for raw image data by the global container", () => {
    const resolver = serviceContainer.resolve("ImageAdapterResolver");
    expect(resolver.resolve(makeImageData(1, 1, []))).toBeInstanceOf(
      ImageDataAdapter
    );
  });

  it("should distort raw image data and return raw image data", async () => {
    const source = makeImageData(4, 4, new Array(16).fill([200, 100, 50, 255]));
    const result = await distort(
      source,
      "AffineProjection",
      [1, 0, 0, 1, 0, 0],
      {
        preferredResampler: "point",
      }
    );
    const output = result.image.getResource();
    expect(isImageDataLike(output)).toBe(true);
    expect(output.width).toBe(4);
    expect(Array.from(output.data.slice(20, 24))).toEqual([200, 100, 50, 255]);
  });
});
