import { describe, it, expect } from "vitest";
import { MAGICK_EPSILON, perceptibleReciprocal } from "../../../src";

describe("perceptibleReciprocal() function", () => {
  it("should return 1/x when |x| >= MAGICK_EPSILON", () => {
    expect(perceptibleReciprocal(2)).toBe(0.5);
    expect(perceptibleReciprocal(-2)).toBe(-0.5);
    expect(perceptibleReciprocal(4)).toBe(0.25);
    expect(perceptibleReciprocal(MAGICK_EPSILON)).toBe(1 / MAGICK_EPSILON);
    expect(perceptibleReciprocal(-MAGICK_EPSILON)).toBe(-1 / MAGICK_EPSILON);
  });

  it("should return ±1/MAGICK_EPSILON with the sign of x when |x| < MAGICK_EPSILON, as IM MagickSafeReciprocal()", () => {
    expect(perceptibleReciprocal(0)).toBe(1e12);
    expect(perceptibleReciprocal(1e-13)).toBe(1e12);
    expect(perceptibleReciprocal(-1e-20)).toBe(-1e12);
    // Number.EPSILON (the 2.0.x threshold) is below MagickEpsilon.
    expect(perceptibleReciprocal(Number.EPSILON)).toBe(1e12);
  });
});
