import { beforeEach, describe, expect, it } from "vitest";
import { CubicBCFactory } from "../../../new-src";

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
});
