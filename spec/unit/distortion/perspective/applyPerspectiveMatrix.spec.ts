import { applyPerspectiveMatrix } from "../../../../src";
import type { PerspectiveMatrix } from "../../../../src";

describe("applyPerspectiveMatrix() function", () => {
  it("Should accept point coordinates and matrix and return new point coorinates", () => {
    const identityMatrix: PerspectiveMatrix = [1, 0, 0, 0, 1, 0, 0, 0];
    expect(applyPerspectiveMatrix(1, 1, identityMatrix)).toEqual([1, 1]);
  });
});
