import { describe, it, expect } from "vitest";
import { gaussJordanElimination, type Matrix } from "../../../src";

describe("gaussJordanElimination() function", () => {
  it("should solve a simple system of equations", () => {
    // Define system of equations
    const coefficients: Matrix = [
      [4, -7, 8],
      [2, -4, 5],
      [-3, 11, 1],
    ];
    const results: Matrix = [[-23, -13, 16]];
    const [result] = gaussJordanElimination(coefficients, results);

    expect(result[0]).toBeCloseTo(-2);
    expect(result[1]).toBeCloseTo(1);
    expect(result[2]).toBeCloseTo(-1);

    const coefficients2 = [
      [1, 5, 3, -4],
      [3, 1, -2, 0],
      [5, -7, 0, 10],
      [0, 3, -5, 0],
    ];
    const results2 = [[20, 9, -9, 1]];
    const [result2] = gaussJordanElimination(coefficients2, results2);

    expect(result2[0]).toBeCloseTo(3);
    expect(result2[1]).toBeCloseTo(2);
    expect(result2[2]).toBeCloseTo(1);
    expect(result2[3]).toBeCloseTo(-1);
  });

  it("handles an unsolvable system", () => {
    // Define an unsolvable system
    const coefficients: Matrix = [
      [2, 3],
      [4, 6],
    ];

    const results: Matrix = [[5, 10]];

    expect(() => gaussJordanElimination(coefficients, results)).toThrow();
  });
  it("solves a system with small but non-zero pivots like IM, without MagickEpsilon clamping", () => {
    // IM divides by the pivot as is. Clamping 1e-13 to MagickEpsilon would give [0.1, 0.2].
    const [result] = gaussJordanElimination(
      [
        [1e-13, 0],
        [0, 1e-13],
      ],
      [[1e-13, 2e-13]]
    );

    expect(result[0]).toBeCloseTo(1, 12);
    expect(result[1]).toBeCloseTo(2, 12);
  });

  it("swaps rows of very different magnitude without losing precision", () => {
    // The pivot is 1e17 at row 1, column 0, so rows 0 and 1 are swapped. An add/subtract swap turns 0.1 into 1e17 and
    // makes the matrix singular.
    const [result] = gaussJordanElimination(
      [
        [0.1, 1],
        [1e17, 1],
      ],
      [[2.1, 1e17 + 2]]
    );

    expect(result[0]).toBeCloseTo(1, 12);
    expect(result[1]).toBeCloseTo(2, 12);
  });

  it("keeps the first of equal pivot candidates, as IM does", () => {
    // The 7 at row 1, column 2 and the 7 at row 2, column 1 tie. IM takes the first. Expected values are IM's
    // GaussJordanElimination() run in double precision (the pivot order decides the last bits).
    const [result] = gaussJordanElimination(
      [
        [1, 1, 3],
        [1, 2, 7],
        [3, 7, 1],
      ],
      [[1, 2, 3]]
    );

    expect(result).toEqual([
      0.16666666666666677, 0.33333333333333326, 0.16666666666666666,
    ]);
  });
});
