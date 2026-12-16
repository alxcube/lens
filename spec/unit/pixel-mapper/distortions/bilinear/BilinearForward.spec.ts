import { describe, it, expect } from "vitest";
import { BilinearForward, InvalidArgument } from "../../../../../src";

// magick -size 128x128 xc:red -verbose -distort BilinearForward \
//   '0,0 26,0  128,0 114,23  128,128 128,100  0,128 0,123' null:  (IM 7.1.2-38)
const coeffs = [
  0.6875, -0.203125, 0.00244140625, 26, 0.1796875, 0.9609375, -0.0028076171875,
  0,
];

describe("BilinearForward class", () => {
  describe("constructor", () => {
    it("should precompute c8 and c9 as ImageMagick does", () => {
      const mapper = new BilinearForward(coeffs);
      expect(mapper.coeffs).toHaveLength(10);
      // IM -verbose FX equivalent: bb=... +0.697144; yy=(-bb+sqrt(rt))/0.003551
      expect(mapper.coeffs[8]).toBeCloseTo(0.697144, 6);
      expect(mapper.coeffs[9]).toBeCloseTo(0.003551, 6);
    });

    it("should recompute given c8 and c9", () => {
      const mapper = new BilinearForward([...coeffs, 100, 100]);
      expect(mapper.coeffs[8]).toBeCloseTo(0.697144, 6);
      expect(mapper.coeffs[9]).toBeCloseTo(0.003551, 6);
    });

    it("should throw InvalidArgument when fewer than 8 coefficients given", () => {
      expect(() => new BilinearForward([1, 0, 0, 0, 0, 1, 0])).toThrowError(
        InvalidArgument
      );
    });
  });

  describe("forwardMap() method", () => {
    it("should map control points to their destinations", () => {
      const mapper = new BilinearForward(coeffs);
      [
        [0, 0, 26, 0],
        [128, 0, 114, 23],
        [128, 128, 128, 100],
        [0, 128, 0, 123],
      ].forEach(([u, v, x, y]) => {
        const [i, j] = mapper.forwardMap(u, v);
        expect(i).toBeCloseTo(x, 10);
        expect(j).toBeCloseTo(y, 10);
      });
    });
  });

  describe("reverseMap() method", () => {
    it("should invert forwardMap() inside the quadrilateral", () => {
      const mapper = new BilinearForward(coeffs);
      for (let u = 0; u <= 128; u += 16) {
        for (let v = 0; v <= 128; v += 16) {
          const [x, y] = mapper.forwardMap(u, v);
          expect(mapper.getValidity(x, y)).toBe(1);
          const [su, sv] = mapper.reverseMap(x, y);
          expect(su).toBeCloseTo(u, 8);
          expect(sv).toBeCloseTo(v, 8);
        }
      }
    });

    it("should give the same result without a getValidity() call first", () => {
      const a = new BilinearForward(coeffs);
      const b = new BilinearForward(coeffs);
      b.getValidity(10, 10);
      expect(a.reverseMap(50.5, 60.5)).toEqual(b.reverseMap(50.5, 60.5));
      a.getValidity(50.5, 60.5);
      expect(a.reverseMap(50.5, 60.5)).toEqual(b.reverseMap(50.5, 60.5));
    });

    it("should solve the degenerate (affine) case linearly", () => {
      // i = 2u + 10, j = 3v - 5: c2 = c6 = 0, so c9 = 0.
      const mapper = new BilinearForward([2, 0, 0, 10, 0, 3, 0, -5]);
      expect(mapper.coeffs[9]).toBe(0);
      expect(mapper.getValidity(30, 25)).toBe(1);
      const [u, v] = mapper.reverseMap(30, 25);
      expect(u).toBeCloseTo(10, 12);
      expect(v).toBeCloseTo(10, 12);
    });
  });

  describe("getValidity() method", () => {
    it("should return 0 where the discriminant is negative", () => {
      // i = u - u*v/64, j = v + u*v/64: discriminant
      // r = (c6*i - c2*j + 1)^2 + 4*c2*j is negative at (-64, 64).
      const mapper = new BilinearForward([1, 0, -1 / 64, 0, 0, 1, 1 / 64, 0]);
      expect(mapper.getValidity(10, 10)).toBe(1);
      expect(mapper.getValidity(-64, 64)).toBe(0);
    });

    it("should return 0 when the degenerate case has no solution", () => {
      // Singular affine: i = u + v, j = u + v -> b = c8 = 0.
      const mapper = new BilinearForward([1, 1, 0, 0, 1, 1, 0, 0]);
      expect(mapper.getValidity(10, 10)).toBe(0);
    });

    it("should return 0 when the x denominator vanishes", () => {
      // i = u*v, j = v: c0 = 0, so u can't be solved on v = 0.
      const mapper = new BilinearForward([0, 0, 1, 0, 0, 1, 0, 0]);
      expect(mapper.getValidity(0, 0)).toBe(0);
      expect(mapper.getValidity(6, 2)).toBe(1);
      const [u, v] = mapper.reverseMap(6, 2);
      expect(u).toBeCloseTo(3, 12);
      expect(v).toBeCloseTo(2, 12);
    });
  });

  describe("getPartialDerivatives() method", () => {
    it("should return constant identity derivatives", () => {
      const mapper = new BilinearForward(coeffs);
      expect(mapper.isConstantPartialDerivatives).toBe(true);
      expect(mapper.getPartialDerivatives()).toEqual([1, 0, 0, 1]);
    });
  });
});
