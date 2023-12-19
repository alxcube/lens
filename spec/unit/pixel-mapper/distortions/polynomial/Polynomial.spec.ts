import { beforeEach, describe, expect, it } from "vitest";
import {
  InvalidArgument,
  InvalidArgumentsLength,
  isPoint,
  Polynomial,
  PolynomialFactory,
} from "../../../../../src";
import { polynomialControlPoints } from "../../../../fixtures/polynomialControlPoints";

describe("PolynomialFactory class", () => {
  let factory: PolynomialFactory;

  beforeEach(() => {
    factory = new PolynomialFactory();
  });

  describe("create() method", () => {
    it("should create Polynomial instance", () => {
      const order = 3;
      const polynomial = factory.create(
        [order].concat(polynomialControlPoints)
      );
      expect(polynomial).toBeInstanceOf(Polynomial);
    });

    it("should throw InvalidArgument when order < 1 or when order > 5", () => {
      expect(() => factory.create([0])).toThrow(InvalidArgument);
      expect(() => factory.create([6])).toThrow(InvalidArgument);
    });

    it("should throw InvalidArgument when order is not integer (except 1.5 -- special case)", () => {
      expect(() =>
        factory.create([2.5].concat(polynomialControlPoints))
      ).toThrow(InvalidArgument);
      expect(
        factory.create([1.5].concat(polynomialControlPoints))
      ).toBeInstanceOf(Polynomial);
    });

    it("should throw InvalidArgumentsLength when number of control points is not enough for given polynomial order", () => {
      expect(() =>
        factory.create([3].concat(polynomialControlPoints.slice(0, 36)))
      ).toThrow(InvalidArgumentsLength);
    });
  });
});

describe("Polynomial class", () => {
  const factory = new PolynomialFactory();
  const order = 3;
  let polynomial: Polynomial;

  beforeEach(() => {
    polynomial = factory.create([order].concat(polynomialControlPoints));
  });

  it("should have 'isConstantPartialDerivatives' property with value of false", () => {
    expect(polynomial.isConstantPartialDerivatives).toBe(false);
  });

  it("should have 'coeffs' property of type array", () => {
    expect(Array.isArray(polynomial.coeffs)).toBe(true);
  });

  describe("reverseMap() method", () => {
    it("should return point", () => {
      expect(isPoint(polynomial.reverseMap(0, 0))).toBe(true);
    });

    it("should return concrete values considering formula", () => {
      const polynomial = new Polynomial([
        3, 10, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10,
      ]);

      expect(polynomial.reverseMap(0, 0)).toEqual([0, 1]);

      expect(polynomial.reverseMap(1, 1)).toEqual([45, 55]);
    });
  });

  describe("getValidity() method", () => {
    it("should return 1", () => {
      expect(polynomial.getValidity()).toBe(1);
    });
  });

  describe("getPartialDerivatives() method", () => {
    it("should return array of 4 numbers", () => {
      const derivatives = polynomial.getPartialDerivatives(0, 0);
      expect(derivatives.length).toBe(4);
      expect(derivatives[0]).toBeTypeOf("number");
      expect(derivatives[1]).toBeTypeOf("number");
      expect(derivatives[2]).toBeTypeOf("number");
      expect(derivatives[3]).toBeTypeOf("number");
    });
  });
});
