import { describe, expect, it } from "vitest";
import { blendColors } from "../../../new-src";

describe("blendColors() function", () => {
  it("should return average color when third argument is omitted", () => {
    const color = blendColors([255, 255, 255, 255], [0, 0, 0, 0]);
    expect(color[0]).toBe(128);
    expect(color[1]).toBe(128);
    expect(color[2]).toBe(128);
    expect(color[3]).toBe(128);
  });

  it("should respect balance argument", () => {
    const color = blendColors([10, 20, 100, 200], [0, 0, 0, 0], 0.1);
    expect(color[0]).toBe(1);
    expect(color[1]).toBe(2);
    expect(color[2]).toBe(10);
    expect(color[3]).toBe(20);
  });
});
