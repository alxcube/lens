import { beforeEach, describe, expect, it } from "vitest";
import { CubicBCFactory } from "../../../src";

describe("CubicBCFactory class", () => {
  let factory: CubicBCFactory;
  beforeEach(() => {
    factory = new CubicBCFactory();
  });

  describe("create() method", () => {
    it("should return cubicBC() function", () => {
      expect(factory.create(1, 2)).toBeTypeOf("function");
    });
  });

  describe("cubicBC function", () => {
    it("should have length of 1 and return number", () => {
      const cubicBC = factory.create(1, 1);
      expect(cubicBC.length).toBe(1);
      expect(cubicBC(1, 1, 1)).toBeTypeOf("number");
    });
  });

  describe("values", () => {
    // Mitchell (B = C = 1/3): 8/9 at 0, 1/18 at 1, 0 from 2.
    it.each([
      [0, 8 / 9],
      [1, 1 / 18],
      [2, 0],
      [3, 0],
    ])("Mitchell should return weight at %s", (x, expected) => {
      expect(factory.create(1 / 3, 1 / 3)(x, 2, 2)).toBeCloseTo(expected, 15);
    });

    // IM computes P0 as 1 - B/3, not (6 - 2B)/6; keep it bit-identical.
    it("should compute coefficients like ImageMagick", () => {
      const b = 0.3782157550939987;
      expect(factory.create(b, 0.3108921224530007)(0, 2, 2)).toBe(
        1.0 - (1.0 / 3.0) * b
      );
    });
  });
});
