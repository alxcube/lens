import { beforeEach, describe, expect, it } from "vitest";
import {
  applyPerspectiveMatrix,
  invertPerspectiveMatrix,
  isBestFitReversePixelMapper,
  isEwaReversePixelMapper,
  isReversePixelMapper,
  Perspective,
  type PerspectiveMatrix,
  PerspectiveProjectionFactory,
  Viewport,
} from "../../../../../src";

describe("applyPerspectiveMatrix() function", () => {
  it("should apply affine matrix to input coordinates and return result coordinates", () => {
    const testCases = [
      { x: 1, y: 2, matrix: [1, 0, 0, 0, 1, 0, 0, 0], expected: [1, 2] },
      {
        x: 3,
        y: 4,
        matrix: [1, 2, 3, 4, 5, 6, 7, 8],
        expected: [0.259, 0.704],
      },
    ];
    testCases.forEach(({ x, y, matrix, expected: [expectedX, expectedY] }) => {
      const [resultX, resultY] = applyPerspectiveMatrix(
        x,
        y,
        matrix as PerspectiveMatrix
      );
      expect(resultX).toBeCloseTo(expectedX);
      expect(resultY).toBeCloseTo(expectedY);
    });
  });
});

describe("invertPerspectiveMatrix() function", () => {
  it("Should invert perspective matrix", () => {
    expect(invertPerspectiveMatrix([1, 0, 0, 0, 1, 0, 0, 0])).toEqual([
      1, 0, 0, 0, 1, 0, 0, 0,
    ]);
    expect(invertPerspectiveMatrix([1, 1, 1, 0, 1, 1, 0, 0])).toEqual([
      1, -1, 0, 0, 1, -1, 0, 0,
    ]);
  });
});

describe("Perspective class", () => {
  let perspective: Perspective;
  beforeEach(() => {
    // Identity matrix
    perspective = new PerspectiveProjectionFactory().create([
      1, 0, 0, 0, 1, 0, 0, 0,
    ]);
  });

  it("should be ReversePixelMapper", () => {
    expect(isReversePixelMapper(perspective)).toBe(true);
  });

  it("should be BestFitReversePixelMapper", () => {
    expect(isBestFitReversePixelMapper(perspective)).toBe(true);
  });

  it("should be EwaReversePixelMapper", () => {
    expect(isEwaReversePixelMapper(perspective)).toBe(true);
  });

  it("should have 'isConstantPartialDerivatives' property with value of false", () => {
    expect(perspective.isConstantPartialDerivatives).toBe(false);
  });

  it("should have 'matrix' property of type array", () => {
    expect(Array.isArray(perspective.matrix)).toBe(true);
  });

  it("should have 'denominator' property of type number", () => {
    expect(perspective.denominator).toBeTypeOf("number");
  });

  it("should have 'forwardMatrix' property of type array", () => {
    expect(Array.isArray(perspective.forwardMatrix)).toBe(true);
  });

  describe("fromForwardMatrix() static method", () => {
    it("should create instance of Perspective from forward mapping perspective matrix", () => {
      expect(
        Perspective.fromForwardMatrix([1, 2, 3, 4, 5, 6, 7, 8])
      ).toBeInstanceOf(Perspective);
    });
  });

  describe("reverseMap() method", () => {
    it("should return equal Point when perspective matrix is identity matrix", () => {
      const point = [30, 58] as const;
      expect(perspective.reverseMap(...point)).toEqual(point);
    });
  });

  describe("getValidity() method", () => {
    it("should return number", () => {
      expect(perspective.getValidity(1, 0, 1)).toBeTypeOf("number");
    });

    it("should scale the horizon anti-aliasing band by output scaling, as ImageMagick does", () => {
      // r = 0.01x + 1; the horizon is at x = -100.
      const horizon = new Perspective([1, 0, 0, 0, 1, 0, 0.01, 0], 1);
      // r = 0.004: |r|*2 = 0.008 is inside the band at scaling 1 (< 0.01)...
      expect(horizon.getValidity(-99.6, 0, 1)).toBeCloseTo(0.1, 10);
      // ...but outside it at scaling 0.25 (>= 0.0025): fully valid.
      expect(horizon.getValidity(-99.6, 0, 0.25)).toBe(1);
      // r = 0.001: inside the narrower band, blended with the scaled slope.
      expect(horizon.getValidity(-99.9, 0, 0.25)).toBeCloseTo(0.1, 10);
      // Sky side stays invalid.
      expect(horizon.getValidity(-101, 0, 0.25)).toBeLessThanOrEqual(0);
    });
  });

  describe("getPartialDerivatives() method", () => {
    it("should return array of 4 numbers", () => {
      const derivatives = perspective.getPartialDerivatives(0, 0);
      expect(Array.isArray(derivatives)).toBe(true);
      expect(derivatives.length).toBe(4);
      derivatives.forEach((d) => expect(d).toBeTypeOf("number"));
    });
  });

  describe("getBestFitViewport() method", () => {
    it("should return Viewport", () => {
      const vp = Viewport.fromLiteral({ width: 100, height: 300 });
      expect(perspective.getBestFitViewport(vp)).toBeInstanceOf(Viewport);
    });
  });

  describe("forwardMap() method", () => {
    it("should return equal point when perspective matrix is identity matrix", () => {
      const point = [40, 87] as const;
      expect(perspective.forwardMap(...point)).toEqual(point);
    });
  });
});
