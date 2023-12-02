import { beforeEach, describe, it, expect } from "vitest";
import {
  isViewportLiteral,
  Viewport,
  type ViewportLiteral,
} from "../../../new-src";

describe("isViewportLiteral() function", () => {
  it("should return true if passed value is ViewportLiteral and false otherwise", () => {
    expect(isViewportLiteral({ x1: 0, y1: 0, x2: 1, y2: 1 })).toBe(true);
    expect(isViewportLiteral({ x: 0, y: 0, width: 10, height: 10 })).toBe(true);
    expect(isViewportLiteral({ width: 10, height: 10 })).toBe(true);
    expect(isViewportLiteral({ x: 0, y: 0 })).toBe(false);
  });
});
describe("Viewport class", () => {
  let vp: Viewport;
  beforeEach(() => {
    vp = new Viewport(0, 0, 99, 99);
  });

  it("should be ViewportLiteral", () => {
    expect(isViewportLiteral(vp)).toBe(true);
  });

  describe("fromLiteral() static method", () => {
    it("should create Viewport instance", () => {
      const literal1: ViewportLiteral = { x1: 2, y1: 2, x2: 3, y2: 3 };
      const vp1 = Viewport.fromLiteral(literal1);
      expect(vp1.x1).toBe(literal1.x1);
      expect(vp1.y1).toBe(literal1.y1);
      expect(vp1.x2).toBe(literal1.x2);
      expect(vp1.x2).toBe(literal1.y2);

      const literal2: ViewportLiteral = { width: 10, height: 10 };
      const vp2 = Viewport.fromLiteral(literal2);
      expect(vp2.x1).toBe(0);
      expect(vp2.y1).toBe(0);
      expect(vp2.x2).toBe(literal2.width - 1);
      expect(vp2.y2).toBe(literal2.height - 1);

      const literal3 = { ...literal2, x: 2, y: 4 };
      const vp3 = Viewport.fromLiteral(literal3);
      expect(vp3.x1).toBe(literal3.x);
      expect(vp3.y1).toBe(literal3.y);
      expect(vp3.x2).toBe(literal3.x + literal3.width - 1);
      expect(vp3.y2).toBe(literal3.y + literal3.height - 1);
    });
  });

  describe("getWidth() method", () => {
    it("should return viewport width", () => {
      expect(vp.getWidth()).toBe(100);
      vp.x1++;
      expect(vp.getWidth()).toBe(99);
    });
  });

  describe("getHeight() method", () => {
    it("should return viewport height", () => {
      expect(vp.getHeight()).toBe(100);
      vp.y2--;
      expect(vp.getHeight()).toBe(99);
    });
  });

  describe("getArea() method", () => {
    it("should return viewport area", () => {
      expect(vp.getArea()).toBe(10000);
      vp.x2 = 49;
      expect(vp.getArea()).toBe(5000);
    });
  });

  describe("expand() method", () => {
    it("should expand viewport to contain given coords", () => {
      expect(vp.x1).toBe(0);
      expect(vp.y1).toBe(0);
      expect(vp.x2).toBe(99);
      expect(vp.y2).toBe(99);

      vp.expand(-1, 100);
      vp.expand(110, -100);

      expect(vp.x1).toBe(-1);
      expect(vp.y1).toBe(-100);
      expect(vp.x2).toBe(110);
      expect(vp.y2).toBe(100);
    });
  });

  describe("clone() method", () => {
    it("should return copy of viewport", () => {
      const clone = vp.clone();
      expect(clone).toEqual(vp);
      expect(clone).not.toBe(vp);
    });
  });

  describe("fixBounds() method", () => {
    it("Should round viewport bounds to integer values", () => {
      vp.x1 = 0.75;
      vp.y1 = 0.25;
      vp.x2 = 1.75;
      vp.y2 = 1.25;
      vp.fixBounds();
      expect(vp.x1).toBe(0);
      expect(vp.y1).toBe(-1);
      expect(vp.x2).toBe(2);
      expect(vp.y2).toBe(1);
    });
  });

  describe("scale() method", () => {
    it("should resize viewport to fit given scale", () => {
      expect(vp.getWidth()).toBe(100);
      expect(vp.getHeight()).toBe(100);
      vp.scale(0.5);
      expect(vp.getWidth()).toBe(50);
      expect(vp.getHeight()).toBe(50);
      vp.scale(2);
      expect(vp.getWidth()).toBe(100);
      expect(vp.getHeight()).toBe(100);
    });
  });

  describe("reset() method", () => {
    it("should reset viewport origin to 0, 0", () => {
      vp.offset(100, 200);
      vp.reset();
      expect(vp.x1).toBe(0);
      expect(vp.y1).toBe(0);
      expect(vp.x2).toBe(99);
      expect(vp.y2).toBe(99);
    });
  });

  describe("offset() method", () => {
    it("should offset viewport origin to given values", () => {
      vp.offset(10, 100);
      expect(vp.x1).toBe(10);
      expect(vp.x2).toBe(109);
      expect(vp.y1).toBe(100);
      expect(vp.y2).toBe(199);
    });
  });
});
