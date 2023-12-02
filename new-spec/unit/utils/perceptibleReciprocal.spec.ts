import { describe, it, expect } from "vitest";
import { EPSILON, perceptibleReciprocal } from "../../../new-src";

describe("perceptibleReciprocal() function", () => {
  it("Should return 1/x when x >= EPSILON", () => {
    expect(perceptibleReciprocal(2)).toBe(0.5);
    expect(perceptibleReciprocal(-2)).toBe(-0.5);
    expect(perceptibleReciprocal(EPSILON)).toBe(1 / EPSILON);
  });

  it("Should return (-)1/EPSILON when x < EPSILON", () => {
    expect(
      perceptibleReciprocal(
        0.0000000000000002220446049250313080847263336181640625 -
          0.0000000000000000000000000000001
      )
    ).toBe(1 / EPSILON);
  });
});
