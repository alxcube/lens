import { beforeEach, describe, it, expect } from "vitest";
import {
  InvalidArgumentsLength,
  Affine,
  AffineFactory,
} from "../../../../../new-src";

describe("AffineFactory class", () => {
  let factory: AffineFactory;
  beforeEach(() => {
    factory = new AffineFactory();
  });

  describe("create() method", () => {
    it("Should create Affine instance from given control points mapping array", () => {
      const instance = factory.create([0, 0, 1, 1]);
      expect(instance).toBeInstanceOf(Affine);
    });

    it("Should throw InvalidArgumentsLength when arguments length is not multiple of 4", () => {
      [[0], [0, 0], [0, 0, 1], [0, 0, 1, 1, 2]].forEach((args) => {
        expect(() => factory.create(args)).toThrowError(InvalidArgumentsLength);
      });
    });

    it("Should throw InvalidArgumentsLength when arguments length is 0", () => {
      expect(() => factory.create([])).toThrowError(InvalidArgumentsLength);
    });

    it("Should throw TypeError when invalid control points mapping passed", () => {
      expect(() =>
        factory.create([0, 0, 0, 0, 0, 0, 1, 1, 0, 0, -1, -1])
      ).toThrowError(TypeError);
    });
  });
});
