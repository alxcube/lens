import { describe, expect, it } from "vitest";
import { degreesToRadians } from "../../../new-src";

describe("degreesToRadians() function", () => {
  it("should convert degrees to radians", () => {
    expect(degreesToRadians(0)).toBe(0);
    expect(degreesToRadians(90)).toBe(Math.PI / 2);
    expect(degreesToRadians(180)).toBe(Math.PI);
    expect(degreesToRadians(360)).toBe(Math.PI * 2);
  });
});
