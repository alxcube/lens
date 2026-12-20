import { beforeEach, describe, expect, it } from "vitest";
import {
  InvalidArgumentsLength,
  Perspective,
  PerspectiveFactory,
} from "../../../../../src";

describe("PerspectiveFactory class", () => {
  let factory: PerspectiveFactory;
  beforeEach(() => {
    factory = new PerspectiveFactory();
  });

  describe("create() method", () => {
    it("Should create Perspective instance from given control points mapping array", () => {
      const controlPoints = [
        0, 0, 0, 0, 99, 0, 90, 5, 99, 99, 80, 70, 0, 99, 0, 80,
      ];
      const instance = factory.create(controlPoints);
      expect(instance).toBeInstanceOf(Perspective);
    });

    it("Should throw InvalidArgumentsLength with fewer than 4 control points (no Affine fallback, unlike ImageMagick)", () => {
      expect(() =>
        factory.create([0, 0, 10, 5, 70, 0, 75, 20, 0, 46, 0, 50])
      ).toThrowError(InvalidArgumentsLength);
      expect(() => factory.create([0, 0, 5, 5])).toThrowError(
        InvalidArgumentsLength
      );
    });

    it("Should throw InvalidArgumentsLength when fewer than 16 arguments are not a multiple of 4", () => {
      expect(() =>
        factory.create([0, 0, 0, 0, 99, 0, 90, 5, 99, 99, 80, 70, 0, 99, 0])
      ).toThrowError(InvalidArgumentsLength);
      expect(() => factory.create([])).toThrowError(InvalidArgumentsLength);
    });

    it("Should throw InvalidArgumentsLength when arguments length is not multiple of 4", () => {
      expect(() =>
        factory.create([
          0, 0, 0, 0, 99, 0, 90, 5, 99, 99, 80, 70, 0, 99, 0, 80, 1,
        ])
      ).toThrowError(InvalidArgumentsLength);
    });

    it("Should throw UnsolvableMatrix when invalid control points mapping passed", () => {
      expect(() =>
        factory.create([0, 0, 0, 0, 0, 0, 1, 1, 0, 0, -1, -1, 0, 0, 2, 2])
      ).toThrowError(TypeError);
    });
  });
});
