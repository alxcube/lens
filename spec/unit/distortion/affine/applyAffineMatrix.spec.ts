import { applyAffineMatrix, degreesToRadians } from "../../../../src";
import type { AffineMatrix } from "../../../../src";

describe("applyAffineMatrix() function", () => {
  it("Should accept point coordinates and matrix and return new point coorinates", () => {
    const identityMatrix: AffineMatrix = [1, 0, 0, 1, 0, 0];
    expect(applyAffineMatrix(1, 1, identityMatrix)).toEqual([1, 1]);
    const rotate90DegMatrix: AffineMatrix = [
      Math.cos(degreesToRadians(90)),
      -Math.sin(degreesToRadians(90)),
      0,
      Math.sin(degreesToRadians(90)),
      Math.cos(degreesToRadians(90)),
      0,
    ];
    const [x, y] = applyAffineMatrix(100, 0, rotate90DegMatrix);
    expect(x).toBeCloseTo(0);
    expect(y).toBeCloseTo(100);
  });
});
