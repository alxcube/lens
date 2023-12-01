import { beforeEach, describe, expect, it } from "vitest";
import {
  Affine,
  type AffineMatrix,
  applyAffineMatrix,
  invertAffineMatrix,
  isBestFitReversePixelMapper,
  isEwaReversePixelMapper,
  isReversePixelMapper,
  Viewport,
} from "../../../../../new-src";

describe("applyAffineMatrix() function", () => {
  it("should apply affine matrix to input coordinates and return result coordinates", () => {
    const testCases = [
      { x: 1, y: 2, matrix: [1, 2, 3, 4, 5, 6], expected: [8, 20] },
      { x: 3, y: 4, matrix: [2, 3, 4, 5, 6, 7], expected: [22, 46] },
    ];
    testCases.forEach(({ x, y, matrix, expected }) => {
      expect(applyAffineMatrix(x, y, matrix as AffineMatrix)).toEqual(expected);
    });
  });
});

describe("invertAffineMatrix() function", () => {
  it("Should invert affine matrix", () => {
    expect(invertAffineMatrix([1, 0, 0, 0, 1, 0])).toEqual([
      1, -0, 0, -0, 1, 0,
    ]);
    expect(invertAffineMatrix([1, 1, 1, 0, 1, 1])).toEqual([
      1, -1, 0, -0, 1, -1,
    ]);
  });
});
describe("Affine class", () => {
  let affine: Affine;
  beforeEach(() => {
    affine = Affine.fromForwardMatrix([1, 0, 0, 0, 1, 0]);
  });

  it("should be ReversePixelMapper", () => {
    expect(isReversePixelMapper(affine)).toBe(true);
  });

  it("should be BestFitReversePixelMapper", () => {
    expect(isBestFitReversePixelMapper(affine)).toBe(true);
  });

  it("should be EwaReversePixelMapper", () => {
    expect(isEwaReversePixelMapper(affine)).toBe(true);
  });

  it("should have 'isConstantPartialDerivatives' property with value of true", () => {
    expect(affine.isConstantPartialDerivatives).toBe(true);
  });

  it("should have 'matrix' property of type array", () => {
    expect(Array.isArray(affine.matrix)).toBe(true);
  });

  it("should have 'forwardMatrix' property of type array", () => {
    expect(Array.isArray(affine.forwardMatrix)).toBe(true);
  });

  describe("fromForwardMatrix() static method", () => {
    it("should create Affine instance from forward mapping affine matrix", () => {
      expect(Affine.fromForwardMatrix([1, 0, 0, 0, 1, 0])).toBeInstanceOf(
        Affine
      );
    });
  });

  describe("reverseMap() method", () => {
    it("should return equal Point for identity matrix", () => {
      const point = [10, 15] as const;
      expect(affine.reverseMap(...point)).toEqual(point); // should be equal since identity matrix is used in test
    });
  });

  describe("getValidity() method", () => {
    it("should return 1", () => {
      expect(affine.getValidity()).toBe(1);
    });
  });

  describe("getPartialDerivatives() method", () => {
    it("should return inverted matrix 0, 1, 3 and 4 elements", () => {
      // inverted identity matrix is same as not inverted
      expect(affine.getPartialDerivatives()).toEqual([1, -0, -0, 1]);
    });
  });

  describe("forwardMap() method", () => {
    it("should return equal Point for identity matrix", () => {
      const point = [34, 48] as const;
      expect(affine.forwardMap(...point)).toEqual(point);
    });
  });

  describe("getBestfitViewport() method", () => {
    it("should return equal viewport for identity matrix", () => {
      const vp = Viewport.fromLiteral({
        x: 10,
        y: 20,
        width: 10,
        height: 5,
      });
      const bestFit = affine.getBestFitViewport(vp);

      // Actual best-fit viewport will be expanded for 1px at each side -- this is desired behavior.
      expect(bestFit.x1).toBe(vp.x1 - 1);
      expect(bestFit.y1).toBe(vp.y1 - 1);
      expect(bestFit.x2).toBe(vp.x2 + 1);
      expect(bestFit.y2).toBe(vp.y2 + 1);
    });
  });
});
