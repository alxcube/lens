import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  AbstractVirtualPixelDecorator,
  type Color,
  isColor,
  isHasAverageColor,
  isHasBackgroundColor,
  isVirtualViewportPixelAccessor,
  Viewport,
} from "../../../../src";
import { createFakeImage } from "../../../mock/FakeImage";
import {
  createFakeImageAdapter,
  type FakeImageAdapter,
} from "../../../mock/FakeImageAdapter";

class MockDecorator extends AbstractVirtualPixelDecorator<FakeImageAdapter> {
  getVirtualPixelColor(): Color {
    return [0, 0, 0, 0];
  }
}

describe("AbstractVirtualPixelDecorator", () => {
  let adapter: FakeImageAdapter;
  let decorated: MockDecorator;
  const width = 300;
  const height = 200;
  const offsetX = 10;
  const offsetY = -15;

  beforeEach(() => {
    adapter = createFakeImageAdapter(createFakeImage(width, height));
    adapter.setViewport(
      Viewport.fromLiteral({ width, height, x: offsetX, y: offsetY })
    );
    decorated = new MockDecorator(adapter);
  });

  it("should be VirtualViewportPixelAccessor", () => {
    expect(isVirtualViewportPixelAccessor(decorated)).toBe(true);
  });

  it("should be HasBackgroundColor", () => {
    expect(isHasBackgroundColor(decorated)).toBe(true);
  });

  it("should be HasAverageColor", () => {
    expect(isHasAverageColor(decorated)).toBe(true);
  });

  it("should have same width and height as decorated instance", () => {
    expect(decorated.width).toBe(adapter.width);
    expect(decorated.height).toBe(adapter.height);
  });

  describe("getPixelColor() method", () => {
    it("should consider virtual viewport", () => {
      const spy = vi.spyOn(adapter, "getPixelColor");
      decorated.getPixelColor(offsetX, offsetY);
      expect(spy).toHaveBeenCalledWith(0, 0);
    });

    it("should call getVirtualPixelColor() if given coords is outside real viewport", () => {
      const spy = vi.spyOn(decorated, "getVirtualPixelColor");
      decorated.getPixelColor(offsetX - 1, offsetY - 1);
      expect(spy).toHaveBeenCalledWith(-1, -1);
    });
  });

  describe("setPixelColor() method", () => {
    it("should consider virtual viewport", () => {
      const spy = vi.spyOn(adapter, "setPixelColor");
      const color = [0, 0, 0, 0] as const;
      decorated.setPixelColor(offsetX, offsetY, color);
      expect(spy).toHaveBeenCalledWith(0, 0, color);
    });
  });

  describe("getDecorated() method", () => {
    it("should return decorated instance", () => {
      expect(decorated.getDecorated()).toBe(adapter);
    });
  });

  describe("getQuantumRange() method", () => {
    it("should return same as decorated instance", () => {
      expect(decorated.getQuantumRange()).toBe(adapter.getQuantumRange());
    });
  });

  describe("getViewport() method", () => {
    it("should return same as decorated instance", () => {
      expect(decorated.getViewport()).toBe(adapter.getViewport());
    });
  });

  describe("getAverageColor() method", () => {
    it("should call decorated instance getAverageColor() method and return Color", () => {
      const spy = vi.spyOn(adapter, "getAverageColor");
      expect(isColor(decorated.getAverageColor())).toBe(true);
      expect(spy).toHaveBeenCalledOnce();
    });
  });

  describe("getBackgroundColor() method", () => {
    it("should call decorated instance getBackgroundColor() method and return Color", () => {
      const spy = vi.spyOn(adapter, "getBackgroundColor");
      expect(isColor(decorated.getBackgroundColor())).toBe(true);
      expect(spy).toHaveBeenCalledOnce();
    });
  });
});
