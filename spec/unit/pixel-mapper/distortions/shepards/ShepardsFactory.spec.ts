import { describe, it, expect } from "vitest";
import {
  InvalidArgumentsLength,
  Shepards,
  ShepardsFactory,
} from "../../../../../src";

const controlPoints = [10, 10, 15, 12, 60, 10, 55, 8];

describe("ShepardsFactory class", () => {
  describe("create() method", () => {
    it("should create Shepards instance with the default power", () => {
      const shepards = new ShepardsFactory().create(controlPoints);
      expect(shepards).toBeInstanceOf(Shepards);
      expect(shepards.power).toBe(2);
      expect(shepards.controlPoints).toEqual(controlPoints);
    });

    it("should accept a single control point", () => {
      expect(new ShepardsFactory().create([1, 2, 3, 4]).controlPoints).toEqual([
        1, 2, 3, 4,
      ]);
    });

    it.each([
      [[]],
      [[2]],
      [[1, 2]],
      [[1, 2, 3, 4, 5, 6]],
      // 4N + 1: no trailing power, as in IM
      [[...controlPoints, 3]],
    ])("should throw InvalidArgumentsLength for %j", (args) => {
      expect(() => new ShepardsFactory().create(args)).toThrow(
        new InvalidArgumentsLength(
          "Shepards : 'requires CP's (4 numbers each)'"
        )
      );
    });
  });
});
