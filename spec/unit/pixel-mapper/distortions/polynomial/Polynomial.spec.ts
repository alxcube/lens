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

    it("should throw InvalidArgument for non-integer orders below 1.5, as IM poly_number_terms()", () => {
      expect(() =>
        factory.create([1.2].concat(polynomialControlPoints))
      ).toThrow(InvalidArgument);
      expect(() =>
        factory.create([1.4999].concat(polynomialControlPoints))
      ).toThrow(InvalidArgument);
    });

    it("should throw InvalidArgumentsLength when number of control points is not enough for given polynomial order", () => {
      expect(() =>
        factory.create([3].concat(polynomialControlPoints.slice(0, 36)))
      ).toThrow(InvalidArgumentsLength);
    });

    it("should not throw for a singular fit, like IM, and should still map the control points", () => {
      // Order 3 with control points on 3 distinct rows only: y(y - 144)(y - 288) and a matching cubic in x vanish on
      // all of them, so the normal matrix is singular. Rounding leaves a tiny last pivot instead of 0, so IM doesn't
      // report 'Unsolvable Matrix' either. The solution is one of infinitely many; only the control points are fixed.
      const args = [
        3, 0, 0, 0, 0, 360, 0, 360, 0, 0, 288, 0, 288, 360, 288, 360, 288, 180,
        0, 180, 0, 180, 288, 180, 288, 0, 144, 0, 144, 360, 144, 360, 144,
        118.8, 144, 118.8, 123.84, 241.2, 144, 241.2, 164.16,
      ];
      const polynomial = factory.create(args);

      for (let i = 1; i < args.length; i += 4) {
        const [u, v] = polynomial.reverseMap(args[i + 2], args[i + 3]);
        expect(u).toBeCloseTo(args[i], 6);
        expect(v).toBeCloseTo(args[i + 1], 6);
      }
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

    // Regression: derivatives were overwritten by the last term instead of
    // summed, and the basis derivatives lacked the power-rule factors (IM 7
    // poly_basis_dx/dy, distort.c).
    it.each([
      [1.5, 4],
      [2, 6],
      [3, 10],
      [4, 15],
      [5, 21],
    ])(
      "should return the derivatives of reverseMap() (order %d, %d terms)",
      (order, nterms) => {
        const coeffs = [order, nterms];
        for (let i = 0; i < nterms * 2; i++) {
          coeffs.push(((i * 7) % 11) / 10 - 0.5);
        }
        const polynomial = new Polynomial(coeffs);
        const h = 1e-5;
        for (const [x, y] of [
          [0.3, 0.7],
          [1.2, -0.4],
          [-0.8, 1.1],
        ]) {
          const [xp, yp] = [
            polynomial.reverseMap(x + h, y),
            polynomial.reverseMap(x, y + h),
          ];
          const [xm, ym] = [
            polynomial.reverseMap(x - h, y),
            polynomial.reverseMap(x, y - h),
          ];
          const [dux, duy, dvx, dvy] = polynomial.getPartialDerivatives(x, y);
          expect(dux).toBeCloseTo((xp[0] - xm[0]) / (2 * h), 6);
          expect(duy).toBeCloseTo((yp[0] - ym[0]) / (2 * h), 6);
          expect(dvx).toBeCloseTo((xp[1] - xm[1]) / (2 * h), 6);
          expect(dvy).toBeCloseTo((yp[1] - ym[1]) / (2 * h), 6);
        }
      }
    );
  });
});
