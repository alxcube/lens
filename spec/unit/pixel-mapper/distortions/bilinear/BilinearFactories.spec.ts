import { beforeEach, describe, it, expect } from "vitest";
import {
  Affine,
  AffineFactory,
  BilinearForward,
  BilinearForwardFactory,
  BilinearReverseFactory,
  InvalidArgumentsLength,
  Polynomial,
  PolynomialFactory,
} from "../../../../../src";

const controlPoints = [
  0, 0, 26, 0, 128, 0, 114, 23, 128, 128, 128, 100, 0, 128, 0, 123,
];

describe("BilinearForwardFactory class", () => {
  let factory: BilinearForwardFactory;

  beforeEach(() => {
    factory = new BilinearForwardFactory();
  });

  describe("create() method", () => {
    it("should create BilinearForward instance", () => {
      expect(factory.create(controlPoints)).toBeInstanceOf(BilinearForward);
    });

    it("should fit coefficients as ImageMagick does", () => {
      // magick -size 128x128 xc:red -verbose -distort BilinearForward \
      //   '0,0 26,0  128,0 114,23  128,128 128,100  0,128 0,123' null:
      const mapper = factory.create(controlPoints) as BilinearForward;
      const expected = [
        0.6875, -0.203125, 0.002441, 26, 0.179688, 0.960938, -0.002808, 0,
      ];
      expected.forEach((value, i) =>
        expect(mapper.coeffs[i]).toBeCloseTo(value, 6)
      );
    });

    it("should fall back to Affine with fewer than 4 control points", () => {
      const args = [0, 0, 5, 5, 10, 0, 20, 5, 0, 10, 5, 15];
      const mapper = factory.create(args);
      expect(mapper).toBeInstanceOf(Affine);
      expect((mapper as Affine).matrix).toEqual(
        new AffineFactory().create(args).matrix
      );
    });

    it("should throw InvalidArgumentsLength on invalid arguments count", () => {
      [[], [0, 0, 1], [...controlPoints, 1]].forEach((args) => {
        expect(() => factory.create(args)).toThrowError(InvalidArgumentsLength);
      });
    });

    it("should throw TypeError when matrix can't be solved", () => {
      expect(() =>
        factory.create([0, 0, 1, 1, 0, 0, 1, 1, 0, 0, 1, 1, 0, 0, 1, 1])
      ).toThrowError(TypeError);
    });
  });
});

describe("BilinearReverseFactory class", () => {
  let factory: BilinearReverseFactory;

  beforeEach(() => {
    factory = new BilinearReverseFactory();
  });

  describe("create() method", () => {
    it("should create Polynomial instance of order 1.5", () => {
      const mapper = factory.create(controlPoints);
      expect(mapper).toBeInstanceOf(Polynomial);
      expect((mapper as Polynomial).coeffs.slice(0, 2)).toEqual([1.5, 4]);
    });

    it("should fit coefficients as ImageMagick does", () => {
      // magick -size 128x128 xc:red -verbose -distort BilinearReverse \
      //   '0,0 26,0  128,0 114,23  128,128 128,100  0,128 0,123' null:
      // xx=+1.504782*ii +0.318084*jj -0.004476*ii*jj -39.124337
      // yy=-0.426358*ii +0.950526*jj +0.005972*ii*jj +11.085313
      const mapper = factory.create(controlPoints) as Polynomial;
      const expected = [
        -39.124337, 1.504782, 0.318084, -0.004476, 11.085313, -0.426358,
        0.950526, 0.005972,
      ];
      expected.forEach((value, i) =>
        expect(mapper.coeffs[i + 2]).toBeCloseTo(value, 6)
      );
    });

    it("should match Polynomial 1.5 with the same control points", () => {
      const bilinear = factory.create(controlPoints) as Polynomial;
      const polynomial = new PolynomialFactory().create([
        1.5,
        ...controlPoints,
      ]);
      bilinear.coeffs.forEach((value, i) =>
        expect(value).toBeCloseTo(polynomial.coeffs[i], 10)
      );
    });

    it("should map control point destinations to their sources", () => {
      const mapper = factory.create(controlPoints);
      for (let i = 0; i < controlPoints.length; i += 4) {
        const [u, v] = mapper.reverseMap(
          controlPoints[i + 2],
          controlPoints[i + 3]
        );
        expect(u).toBeCloseTo(controlPoints[i], 8);
        expect(v).toBeCloseTo(controlPoints[i + 1], 8);
      }
    });

    it("should fall back to Affine with fewer than 4 control points", () => {
      expect(factory.create([0, 0, 5, 5])).toBeInstanceOf(Affine);
    });

    it("should throw InvalidArgumentsLength on invalid arguments count", () => {
      [[], [0, 0, 1], [...controlPoints, 1]].forEach((args) => {
        expect(() => factory.create(args)).toThrowError(InvalidArgumentsLength);
      });
    });
  });
});
