import { beforeEach, describe, expect, it } from "vitest";
import {
  AbstractImageAdapter,
  InterpolationMethod,
  isColor,
  Viewport,
  VirtualPixelMethod,
} from "../../../new-src";
import type { FakeImage } from "../../mock/FakeImage";
import { createFakeImage } from "../../mock/FakeImage";
import type { FakeImageAdapter } from "../../mock/FakeImageAdapter";
import { createFakeImageAdapter } from "../../mock/FakeImageAdapter";

describe("AbstractImageAdapter class", () => {
  let image: FakeImage;
  let adapter: FakeImageAdapter;

  beforeEach(() => {
    image = createFakeImage(200, 100);
    adapter = createFakeImageAdapter(image);
  });

  describe("'width' property", () => {
    it("should be same as resource width", () => {
      expect(adapter.width).toBe(image.width);
    });
  });

  describe("'height' property", () => {
    it("should be same as resource height", () => {
      expect(adapter.height).toBe(image.height);
    });
  });

  describe("getViewport() method", () => {
    it("should return image virtual viewport", () => {
      const viewport = adapter.getViewport();
      expect(viewport.x1).toBe(0);
      expect(viewport.x2).toBe(image.width - 1);
      expect(viewport.y1).toBe(0);
      expect(viewport.y2).toBe(image.height - 1);
    });
  });

  describe("setViewport() method", () => {
    it("should set image virtual viewport", () => {
      const viewport = new Viewport(10, 20, 30, 40);
      adapter.setViewport(viewport);
      expect(adapter.getViewport()).toEqual(viewport);
    });
  });

  describe("getBackgroundColor() method", () => {
    it("should return transparent color by default", () => {
      const color = adapter.getBackgroundColor();
      expect(color[0]).toBe(0);
      expect(color[1]).toBe(0);
      expect(color[2]).toBe(0);
      expect(color[3]).toBe(0);
    });
  });

  describe("setBackgroundColor() method", () => {
    it("should set image background color", () => {
      const color = [1, 2, 3, 4] as const;
      adapter.setBackgroundColor(color);
      expect(adapter.getBackgroundColor()).toEqual(color);
    });
  });

  describe("getInterpolationMethod() method", () => {
    it("should return InterpolationMethod.AVERAGE by default", () => {
      expect(adapter.getInterpolationMethod()).toBe(
        InterpolationMethod.AVERAGE
      );
    });
  });

  describe("setInterpolationMethod() method", () => {
    it("should set image color interpolation method", () => {
      adapter.setInterpolationMethod(InterpolationMethod.INTEGER);
      expect(adapter.getInterpolationMethod()).toBe(
        InterpolationMethod.INTEGER
      );
    });
  });

  describe("getVirtualPixelMethod() method", () => {
    it("should return VirtualPixelMethod.TRANSPARENT by default", () => {
      expect(adapter.getVirtualPixelMethod()).toBe(
        VirtualPixelMethod.TRANSPARENT
      );
    });
  });

  describe("setVirtualPixelMethod() method", () => {
    it("should set image virtual pixel method", () => {
      adapter.setVirtualPixelMethod(VirtualPixelMethod.BACKGROUND);
      expect(adapter.getVirtualPixelMethod()).toBe(
        VirtualPixelMethod.BACKGROUND
      );
    });
  });

  describe("getQuantumRange() method", () => {
    it("should return 255", () => {
      expect(adapter.getQuantumRange()).toBe(255);
    });
  });

  describe("getPixelColor() method", () => {
    it("should return color", () => {
      expect(isColor(adapter.getPixelColor(0, 0))).toBe(true);
    });
  });

  describe("getBlank() method", () => {
    it("should return promise of new instance of adapter", async () => {
      const vp = Viewport.fromLiteral({ x1: 10, x2: 21, y1: 30, y2: 41 });
      const blank = await adapter.getBlank(vp);
      expect(blank).toBeInstanceOf(AbstractImageAdapter);
      expect(blank).not.toBe(adapter);
      expect(blank.getViewport()).toEqual(vp);
    });
  });

  describe("scale() method", () => {
    it("should return promise of adapter, scaled to given scale", async () => {
      const scale = 2;
      const scaled = await adapter.scale(scale);
      expect(scaled).toBeInstanceOf(AbstractImageAdapter);
      expect(scaled.width).toBe(adapter.width * scale);
      expect(scaled.height).toBe(adapter.height * scale);
      expect(scaled.getViewport().getWidth()).toBe(adapter.width * scale);
      expect(scaled.getViewport().getHeight()).toBe(adapter.height * scale);
    });
  });
});
