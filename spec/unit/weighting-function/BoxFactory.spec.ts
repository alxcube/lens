import { beforeEach, describe, expect, it } from "vitest";
import { BoxFactory } from "../../../src";

describe("BoxFactory class", () => {
  let factory: BoxFactory;
  beforeEach(() => {
    factory = new BoxFactory();
  });

  describe("create() method", () => {
    it("should creater box() function which in turn always returns 1", () => {
      const box = factory.create();
      expect(box(1, 2, 3)).toBe(1);
      expect(box(300, 200, 100)).toBe(1);
    });

    it("should not limit the weight by support (IM Box() doesn't either)", () => {
      const box = factory.create();
      expect(box(Math.SQRT1_2, 0.5, 0.5)).toBe(1);
      expect(box(0.6, 0.5, 0.5)).toBe(1);
    });
  });
});
