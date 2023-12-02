import { describe, it, expect } from "vitest";
import { makeCanvas } from "../../../new-src";

describe.skip("makeCanvas() function", () => {
  it("Should return canvas with provided dimensions", () => {
    const canvas = makeCanvas(100, 50);
    expect(canvas.width).toBe(100);
    expect(canvas.height).toBe(50);
  });

  it("Should return offscreen canvas by default", () => {
    expect(makeCanvas(100, 50)).toBeInstanceOf(OffscreenCanvas);
  });

  it("Should return html5 canvas element when forceOnscreen is set to true", () => {
    expect(makeCanvas(100, 50, true)).toBeInstanceOf(HTMLCanvasElement);
  });
});
