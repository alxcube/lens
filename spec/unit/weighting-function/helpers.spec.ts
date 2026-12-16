import { describe, expect, it } from "vitest";
import {
  besselI0,
  besselOrderOne,
  magickSafeReciprocal,
} from "../../../src/weighting-function/helpers";

describe("weighting function helpers", () => {
  describe("besselOrderOne()", () => {
    // Reference J1(x) from the power series, evaluated with 60 digits.
    it.each([
      [0, 0],
      [0.5, 0.2422684576748739],
      [1, 0.4400505857449335],
      [2, 0.5767248077568734],
      [5, -0.32757913759146523],
      [7.9, 0.21917939992175114],
      [8, 0.23463634685391463], // asymptotic branch from here
      [8.5, 0.2731219636740537],
      [10, 0.04347274616886144],
      [20, 0.06683312417585005],
      [-3, -0.3390589585259365],
      [-10, -0.04347274616886144],
    ])("should return J1(%s)", (x, expected) => {
      expect(besselOrderOne(x)).toBeCloseTo(expected, 12);
    });

    it("should be zero at the first zero of J1 (3.8317059702075125)", () => {
      expect(besselOrderOne(3.8317059702075125)).toBeCloseTo(0, 12);
    });
  });

  describe("besselI0()", () => {
    it.each([
      [0, 1],
      [1, 1.2660658777520084],
      [6.5, 106.2928582439956],
    ])("should return I0(%s)", (x, expected) => {
      expect(besselI0(x)).toBeCloseTo(expected, 10);
    });
  });

  describe("magickSafeReciprocal()", () => {
    it("should return 1/x, limited to 1/MagickEpsilon", () => {
      expect(magickSafeReciprocal(4)).toBe(0.25);
      expect(magickSafeReciprocal(0)).toBe(1e12);
      expect(magickSafeReciprocal(-1e-20)).toBe(-1e12);
    });
  });
});
