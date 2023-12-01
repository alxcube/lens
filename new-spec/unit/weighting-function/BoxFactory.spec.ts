import { beforeEach, describe, expect, it } from "vitest";
import { BoxFactory } from "../../../new-src";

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
  });
});
