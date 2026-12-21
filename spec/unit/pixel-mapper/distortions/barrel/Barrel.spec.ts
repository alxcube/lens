import { describe, it, expect } from "vitest";
import {
  Barrel,
  InvalidArgument,
  isBestFitReversePixelMapper,
  isEwaReversePixelMapper,
  MAGICK_EPSILON,
} from "../../../../../src";

// [Ax, Bx, Cx, Dx, Ay, By, Cy, Dy, Xc, Yc], pixel scale.
const coeffs = [2e-6, -1e-4, 3e-3, 0.9, -1e-6, 2e-4, -1e-3, 1.1, 40, 30];

const numericDerivatives = (mapper: Barrel, x: number, y: number) => {
  const h = 1e-4;
  const [u1, v1] = mapper.reverseMap(x + h, y);
  const [u0, v0] = mapper.reverseMap(x - h, y);
  const [u3, v3] = mapper.reverseMap(x, y + h);
  const [u2, v2] = mapper.reverseMap(x, y - h);
  return [
    (u1 - u0) / (2 * h),
    (u3 - u2) / (2 * h),
    (v1 - v0) / (2 * h),
    (v3 - v2) / (2 * h),
  ];
};

describe("Barrel class", () => {
  describe("constructor", () => {
    it("should store coefficients and mode", () => {
      const barrel = new Barrel(coeffs, true);
      expect(barrel.coeffs).toEqual(coeffs);
      expect(barrel.inverse).toBe(true);
      expect(new Barrel(coeffs).inverse).toBe(false);
    });

    it("should throw InvalidArgument when fewer than 10 coefficients given", () => {
      expect(() => new Barrel(coeffs.slice(0, 9))).toThrow(InvalidArgument);
    });
  });

  it("should be EWA mapper without best fit", () => {
    const barrel = new Barrel(coeffs);
    expect(isEwaReversePixelMapper(barrel)).toBe(true);
    expect(barrel.isConstantPartialDerivatives).toBe(false);
    expect(isBestFitReversePixelMapper(barrel)).toBe(false);
  });

  describe("reverseMap() method", () => {
    it("should multiply the radius by the polynomial (Barrel)", () => {
      const barrel = new Barrel(coeffs);
      const [x, y] = [70, 70]; // dx = 30, dy = 40, r = 50
      const fx = ((2e-6 * 50 - 1e-4) * 50 + 3e-3) * 50 + 0.9;
      const fy = ((-1e-6 * 50 + 2e-4) * 50 - 1e-3) * 50 + 1.1;
      const [u, v] = barrel.reverseMap(x, y);
      expect(u).toBeCloseTo(30 * fx + 40, 10);
      expect(v).toBeCloseTo(40 * fy + 30, 10);
    });

    it("should divide the radius by the polynomial (BarrelInverse)", () => {
      const barrel = new Barrel(coeffs, true);
      const fx = ((2e-6 * 50 - 1e-4) * 50 + 3e-3) * 50 + 0.9;
      const fy = ((-1e-6 * 50 + 2e-4) * 50 - 1e-3) * 50 + 1.1;
      const [u, v] = barrel.reverseMap(70, 70);
      expect(u).toBeCloseTo(30 / fx + 40, 10);
      expect(v).toBeCloseTo(40 / fy + 30, 10);
    });

    it("should map the centre to itself", () => {
      expect(new Barrel(coeffs).reverseMap(40, 30)).toEqual([40, 30]);
      expect(new Barrel(coeffs, true).reverseMap(40, 30)).toEqual([40, 30]);
    });

    it("should bound the reciprocal by 1/MagickEpsilon when the divisor vanishes", () => {
      // D = 0 and no other terms: fx = fy = 0 everywhere.
      const barrel = new Barrel([0, 0, 0, 0, 0, 0, 0, -0, 0, 0], true);
      const [u, v] = barrel.reverseMap(1, -2);
      expect(u).toBeCloseTo(1 / MAGICK_EPSILON, 0);
      expect(v).toBeCloseTo(-2 / MAGICK_EPSILON, 0);
    });
  });

  describe("getValidity() method", () => {
    it("should return 1", () => {
      expect(new Barrel(coeffs).getValidity()).toBe(1);
    });
  });

  describe("getPartialDerivatives() method", () => {
    for (const inverse of [false, true]) {
      it(`should match numeric derivatives of reverseMap() (inverse: ${inverse})`, () => {
        const barrel = new Barrel(coeffs, inverse);
        for (const [x, y] of [
          [70, 70],
          [3.5, 10.5],
          [41, 29],
          [100, -20],
        ]) {
          const actual = barrel.getPartialDerivatives(x, y);
          const expected = numericDerivatives(barrel, x, y);
          actual.forEach((d, i) => expect(d).toBeCloseTo(expected[i], 6));
        }
      });
    }

    it("should return D at the centre (Barrel)", () => {
      expect(new Barrel(coeffs).getPartialDerivatives(40, 30)).toEqual([
        0.9, 0, 0, 1.1,
      ]);
    });

    it("should return 1/D at the centre (BarrelInverse)", () => {
      const d = new Barrel(coeffs, true).getPartialDerivatives(40, 30);
      expect(d[0]).toBeCloseTo(1 / 0.9, 12);
      expect(d[3]).toBeCloseTo(1 / 1.1, 12);
      expect(d[1]).toBe(0);
      expect(d[2]).toBe(0);
    });
  });
});
