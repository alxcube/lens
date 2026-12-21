import { beforeEach, describe, expect, it, vi } from "vitest";
import { isColor, Viewport, VirtualViewportProxy } from "../../../src";
import { createFakeImage, type FakeImage } from "../../mock/FakeImage";
import {
  createFakeImageAdapter,
  type FakeImageAdapter,
} from "../../mock/FakeImageAdapter";

describe("VirtualViewportProxy class", () => {
  let adapter: FakeImageAdapter;
  let proxy: VirtualViewportProxy<FakeImage>;
  const width = 300;
  const height = 100;
  const offsetX = 10;
  const offsetY = -10;

  beforeEach(() => {
    adapter = createFakeImageAdapter(createFakeImage(width, height));
    adapter.setViewport(
      Viewport.fromLiteral({ width, height, x: offsetX, y: offsetY })
    );
    proxy = new VirtualViewportProxy<FakeImage>(adapter);
  });

  it("should have width equal to wrapped adapter width", () => {
    expect(proxy.width).toBe(adapter.width);
  });

  it("should have height equal to wrapped adapter height", () => {
    expect(proxy.height).toBe(adapter.height);
  });

  describe("getAdapter() method", () => {
    it("should return wrapped adapter", () => {
      expect(proxy.getAdapter()).toBe(adapter);
    });
  });

  describe("getPixelColor() method", () => {
    it("should return color", () => {
      expect(isColor(proxy.getPixelColor(50, 50))).toBe(true);
    });

    it("should call wrapped adapter getPixelColor() method with correct coordinates", () => {
      const spy = vi.spyOn(adapter, "getPixelColor");
      proxy.getPixelColor(offsetX, offsetY);
      expect(spy).toHaveBeenCalledWith(0, 0);
    });
  });

  describe("setPixelColor() method", () => {
    it("should call wrapped adapter setPixelColor() method with correct coordinates", () => {
      const color = [0, 0, 0, 256] as const;
      const spy = vi.spyOn(adapter, "setPixelColor");
      proxy.setPixelColor(offsetX, offsetY, color);
      expect(spy).toHaveBeenCalledWith(0, 0, color);
    });
  });

  describe("with fractional viewport origin", () => {
    // 0.1 * 3 = 0.30000000000000004, and (x1 + 2) - x1 is 1.9999999999999998.
    const x1 = 0.1 * 3;
    const y1 = -2.5;

    beforeEach(() => {
      adapter.setViewport(
        Viewport.fromLiteral({ width, height, x: x1, y: y1 })
      );
      proxy = new VirtualViewportProxy<FakeImage>(adapter);
    });

    it("should write pixel (x1 + i, y1 + j) at adapter pixel (i, j)", () => {
      const color = [0, 0, 0, 255] as const;
      const spy = vi.spyOn(adapter, "setPixelColor");
      for (const [i, j] of [
        [0, 0],
        [2, 1],
        [width - 1, height - 1],
      ]) {
        proxy.setPixelColor(x1 + i, y1 + j, color);
        expect(spy).toHaveBeenLastCalledWith(i, j, color);
      }
    });

    it("should read pixel (x1 + i, y1 + j) from adapter pixel (i, j)", () => {
      const spy = vi.spyOn(adapter, "getPixelColor");
      proxy.getPixelColor(x1 + 2, y1 + 1);
      expect(spy).toHaveBeenLastCalledWith(2, 1);
    });

    it("should read the pixel whose cell holds the coordinate", () => {
      const spy = vi.spyOn(adapter, "getPixelColor");
      proxy.getPixelColor(x1 + 2.9, y1 + 0.5);
      expect(spy).toHaveBeenLastCalledWith(2, 0);
    });
  });

  describe("getViewport() method", () => {
    it("should return wrapped adapter's viewport", () => {
      expect(proxy.getViewport()).toBe(adapter.getViewport());
    });
  });

  describe("setViewport() method", () => {
    it("should set new viewport on wrapped adapter", () => {
      const vp = Viewport.fromLiteral({ width, height, x: 300, y: 400 });
      expect(adapter.getViewport()).not.toEqual(vp);
      proxy.setViewport(vp);
      expect(adapter.getViewport()).toEqual(vp);
    });

    it("should update own viewport offset from given viewport", () => {
      const newOffsetX = -345;
      const newOffsetY = 111;
      const spy = vi.spyOn(adapter, "getPixelColor");
      proxy.setViewport(
        Viewport.fromLiteral({ width, height, x: newOffsetX, y: newOffsetY })
      );
      proxy.getPixelColor(newOffsetX, newOffsetY);
      expect(spy).toHaveBeenCalledWith(0, 0);
    });
  });

  describe("getBackgroundColor() method", () => {
    it("should call wrapped adapter getBackgroundColor() method and return color", () => {
      const spy = vi.spyOn(adapter, "getBackgroundColor");
      expect(isColor(proxy.getBackgroundColor())).toBe(true);
      expect(spy).toHaveBeenCalledOnce();
    });
  });

  describe("setBackgroundColor() method", () => {
    it("should call wrapped adapter setBackgroundColor() method with same argument", () => {
      const spy = vi.spyOn(adapter, "setBackgroundColor");
      const color = [0, 0, 0, 0] as const;
      proxy.setBackgroundColor(color);
      expect(spy).toHaveBeenCalledWith(color);
    });
  });

  describe("getAverageColor() method", () => {
    it("should call wrapped adapter getAverageColor() method and return color", () => {
      const spy = vi.spyOn(adapter, "getAverageColor");
      expect(isColor(proxy.getAverageColor())).toBe(true);
      expect(spy).toHaveBeenCalledOnce();
    });
  });

  describe("getQuantumRange() method", () => {
    it("should call wrapped adapter getQuantumRange() method and return number", () => {
      const spy = vi.spyOn(adapter, "getQuantumRange");
      expect(proxy.getQuantumRange()).toBeTypeOf("number");
      expect(spy).toHaveBeenCalledOnce();
    });
  });

  describe("getBlank() method", () => {
    it("should return promise of VirtualViewportProxy", () => {
      expect(
        proxy.getBlank(Viewport.fromLiteral({ width, height }))
      ).toBeInstanceOf(VirtualViewportProxy);
    });
  });

  describe("scale() method", () => {
    it("should return promise of VirtualViewportProxy, scaled to given factor", () => {
      const scaled = proxy.scale(2);
      expect(scaled).toBeInstanceOf(VirtualViewportProxy);
      expect(scaled.width).toBe(proxy.width * 2);
      expect(scaled.height).toBe(proxy.height * 2);
    });
  });

  describe("getResource() method", () => {
    it("should return same resource as wrapped adapter", () => {
      expect(proxy.getResource()).toBe(adapter.getResource());
    });
  });

  describe("commit() method", () => {
    it("should call wrapped adapter commit() method", () => {
      const spy = vi.spyOn(adapter, "commit");
      proxy.commit();
      expect(spy).toHaveBeenCalledOnce();
    });
  });
});
