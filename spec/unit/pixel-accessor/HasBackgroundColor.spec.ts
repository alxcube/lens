import { describe, expect, it } from "vitest";
import { isHasBackgroundColor } from "../../../src";

describe("isHasBackgroundColor() function", () => {
  it("should return true if given object has getBackgroundColor() method, and false otherwise", () => {
    expect(isHasBackgroundColor({})).toBe(false);
    expect(
      isHasBackgroundColor({ getBackgroundColor: () => [0, 0, 0, 0] })
    ).toBe(true);
  });
});
