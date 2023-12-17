import { describe, expect, it } from "vitest";
import { isHasAverageColor } from "../../../src";

describe("isHasAverageColor() function", () => {
  it("should return true if given object has getAverageColor() method, and false otherwise", () => {
    expect(isHasAverageColor({})).toBe(false);
    expect(
      isHasAverageColor({
        getAverageColor() {
          return;
        },
      })
    ).toBe(true);
  });
});
