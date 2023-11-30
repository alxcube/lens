import { describe, it, expect } from "vitest";
import { LeastSquares } from "../../../new-src/utils";

describe("LeastSquares class", () => {
  it("should solve equations system", () => {
    const ls = new LeastSquares(2);

    const sourceData = [
      [-2, -11.47],
      [-1, -7.59],
      [0, -4.32],
      [1, -0.41],
      [2, 3.01],
      [3, 6.91],
      [4, 10.12],
      [5, 14.08],
    ];

    sourceData.forEach(([x, y]) => {
      ls.addTerms([x * x, x], [x * y]);
      ls.addTerms([x, 1], [y]);
    });

    const [result] = ls.solve();
    expect(result[0]).toBeCloseTo(3.625, 1);
    expect(result[1]).toBeCloseTo(-4.146, 1);
  });
});
