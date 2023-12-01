import { beforeEach, describe, it, expect } from "vitest";
import { Affine, AffineProjectionFactory } from "../../../../../new-src";

describe("AffineProjectionFactory class", () => {
  let factory: AffineProjectionFactory;
  beforeEach(() => {
    factory = new AffineProjectionFactory();
  });

  describe("create() method", () => {
    it("Should create Affine instance using forward affine matrix", () => {
      const instance = factory.create([1, 0, 0, 0, 1, 0]);
      expect(instance).toBeInstanceOf(Affine);
    });
  });
});
