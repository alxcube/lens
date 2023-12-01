import { beforeEach, describe, expect, it } from "vitest";
import {
  InvalidArgumentsLength,
  Perspective,
  PerspectiveFactory,
} from "../../../../../new-src";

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

    it("Should throw InvalidArgumentsLength when arguments length is less than 16", () => {
      expect(() =>
        factory.create([0, 0, 0, 0, 99, 0, 90, 5, 99, 99, 80, 70, 0, 99, 0])
      ).toThrowError(InvalidArgumentsLength);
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
