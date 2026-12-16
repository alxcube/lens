import { beforeEach, describe, it, expect } from "vitest";
import {
  Affine,
  InvalidArgumentsLength,
  RigidAffineFactory,
} from "../../../../../src";

describe("RigidAffineFactory class", () => {
  let factory: RigidAffineFactory;

  beforeEach(() => {
    factory = new RigidAffineFactory();
  });

  describe("create() method", () => {
    it("should create Affine instance", () => {
      expect(factory.create([0, 0, 1, 1, 10, 0, 11, 1])).toBeInstanceOf(Affine);
    });

    it("should fit least-squares rigid transform as ImageMagick does", () => {
      // magick -size 100x60 xc:red -verbose -distort RigidAffine \
      //   '0,0 10,10  100,0 90,50  0,60 -20,50' null:  (IM 7.1.2-38)
      const mapper = factory.create([
        0, 0, 10, 10, 100, 0, 90, 50, 0, 60, -20, 50,
      ]);
      const expectedReverse = [
        0.951546, 0.551363, -12.2579, -0.551363, 0.951546, -0.187014,
      ];
      const expectedForward = [
        0.786765, -0.455882, 9.55882, 0.455882, 0.786765, 5.73529,
      ];
      mapper.matrix.forEach((value, i) =>
        expect(value).toBeCloseTo(expectedReverse[i], 4)
      );
      mapper.forwardMatrix.forEach((value, i) =>
        expect(value).toBeCloseTo(expectedForward[i], 4)
      );
    });

    it("should be exact for two control points", () => {
      // Rotate by 90 degrees around (10, 10) and scale by 2.
      const mapper = factory.create([10, 10, 10, 10, 20, 10, 10, 30]);
      const [u, v] = mapper.reverseMap(10, 30);
      expect(u).toBeCloseTo(20, 10);
      expect(v).toBeCloseTo(10, 10);
      const [x, y] = mapper.forwardMap(10, 20);
      expect(x).toBeCloseTo(-10, 10);
      expect(y).toBeCloseTo(10, 10);
    });

    it("should not produce shear", () => {
      const [sx, rx, , ry, sy] = factory.create([
        0, 0, 3, 1, 50, 0, 47, 20, 0, 40, -11, 32, 50, 40, 41, 61,
      ]).matrix;
      expect(sx).toBeCloseTo(sy, 12);
      expect(rx).toBeCloseTo(-ry, 12);
    });

    it("should throw InvalidArgumentsLength when fewer than 2 control points given", () => {
      [[], [0, 0, 1, 1]].forEach((args) => {
        expect(() => factory.create(args)).toThrowError(InvalidArgumentsLength);
      });
    });

    it("should throw InvalidArgumentsLength when arguments length is not multiple of 4", () => {
      expect(() => factory.create([0, 0, 1, 1, 2, 2, 3])).toThrowError(
        InvalidArgumentsLength
      );
    });

    it("should throw TypeError when matrix can't be solved", () => {
      expect(() => factory.create([0, 0, 1, 1, 0, 0, 1, 1])).toThrowError(
        TypeError
      );
    });
  });
});
