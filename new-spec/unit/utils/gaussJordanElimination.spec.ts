import { describe, it, expect } from "vitest";
import { gaussJordanElimination, type Matrix } from "../../../new-src/utils";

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
});
