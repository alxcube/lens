import { beforeEach, describe, expect, it } from "vitest";
import {
  Affine,
  AffineFactory,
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

    it("Should fall back to Affine with fewer than 4 control points, as ImageMagick does", () => {
      // magick -size 70x46 xc:red -verbose -distort Perspective \
      //   '0,0 10,5  70,0 75,20  0,46 0,50' null:  -> AffineProjection
      //   '0.928571,0.214286,-0.217391,0.978261,10,5' (sx,ry,rx,sy,tx,ty)
      const args = [0, 0, 10, 5, 70, 0, 75, 20, 0, 46, 0, 50];
      const instance = factory.create(args);
      expect(instance).toBeInstanceOf(Affine);
      expect(instance.matrix).toEqual(new AffineFactory().create(args).matrix);
      [0.928571, -0.217391, 10, 0.214286, 0.978261, 5].forEach((value, i) =>
        expect(instance.forwardMatrix[i]).toBeCloseTo(value, 5)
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
