import { describe, it, expect } from "vitest";
import {
  InvalidArgument,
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

    it("should take a trailing argument as the power", () => {
      const shepards = new ShepardsFactory().create([...controlPoints, 3.5]);
      expect(shepards.power).toBe(3.5);
      expect(shepards.controlPoints).toEqual(controlPoints);
      expect(shepards.reverseMap(20.5, 30.5)).toEqual(
        new Shepards(controlPoints, 3.5).reverseMap(20.5, 30.5)
      );
    });

    it("should accept a single control point", () => {
      expect(new ShepardsFactory().create([1, 2, 3, 4]).controlPoints).toEqual([
        1, 2, 3, 4,
      ]);
    });

    it.each([[[]], [[2]], [[1, 2]], [[1, 2, 3, 4, 5, 6]]])(
      "should throw InvalidArgumentsLength for %j",
      (args) => {
        expect(() => new ShepardsFactory().create(args)).toThrow(
          InvalidArgumentsLength
        );
      }
    );

    it("should throw InvalidArgument for a power that isn't positive", () => {
      expect(() => new ShepardsFactory().create([...controlPoints, 0])).toThrow(
        InvalidArgument
      );
    });
  });
});
