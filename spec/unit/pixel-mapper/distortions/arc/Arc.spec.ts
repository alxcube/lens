import { beforeEach, describe, expect, it } from "vitest";
import {
  type Arc,
  ArcFactory,
  isBestFitReversePixelMapper,
  isEwaReversePixelMapper,
  isPoint,
  isReversePixelMapper,
  Viewport,
} from "../../../../../src";

describe("Arc class", () => {
  let vp: Viewport;
  let arc: Arc;
  beforeEach(() => {
    vp = Viewport.fromLiteral({ width: 100, height: 100 });
    arc = new ArcFactory().create([90], vp);
  });

  it("should be ReversePixelMapper", () => {
    expect(isReversePixelMapper(arc)).toBe(true);
  });

  it("should be BestFitReversePixelMapper", () => {
    expect(isBestFitReversePixelMapper(arc)).toBe(true);
  });

  it("should be EwaReversePixelMapper", () => {
    expect(isEwaReversePixelMapper(arc)).toBe(true);
  });

  it("should have 'isConstantPartialDerivatives' prop with value of false", () => {
    expect(arc.isConstantPartialDerivatives).toBe(false);
  });

  it("should have 'forceBestFit' prop with value of true", () => {
    expect(arc.forceBestFit).toBe(true);
  });

  it("should skip the source offset correction, as IM does for Arc", () => {
    expect(arc.skipSourceOffsetCorrection).toBe(true);
  });

  it("should have 'c0', 'c1', 'c2', 'c3', 'c4' props of type number", () => {
    Array.from({ length: 5 }, (_, i) => `c${i}` as keyof Partial<Arc>).forEach(
      (prop) => {
        expect(arc[prop]).toBeTypeOf("number");
      }
    );
  });

  describe("reverseMap() method", () => {
    it("should return Point", () => {
      expect(isPoint(arc.reverseMap(0, 0))).toBe(true);
    });
  });

  describe("getValidity() method", () => {
    it("should return 1", () => {
      expect(arc.getValidity()).toBe(1);
    });
  });

  describe("getPartialDerivatives() method", () => {
    it("should return array of 4 numbers", () => {
      const derivatives = arc.getPartialDerivatives(0, 0);
      expect(Array.isArray(derivatives)).toBe(true);
      expect(derivatives.length).toBe(4);
      derivatives.forEach((d) => expect(d).toBeTypeOf("number"));
    });
  });

  describe("getBestFitViewport() method", () => {
    it("should return Viewport", () => {
      expect(arc.getBestFitViewport(vp)).toBeInstanceOf(Viewport);
    });
  });
});
