import { describe, expect, it } from "vitest";
import { makeCanvas, toHTMLCanvasElement } from "../../../src";

describe("toHTMLCanvasElement() function", () => {
  it("should return save canvas if instance of HTMLCanvasElement was passed", () => {
    const canvas = makeCanvas(1, 1, true);
    expect(toHTMLCanvasElement(canvas)).toBe(canvas);
  });

  it("should return instance of HTMLCanvasElement if OffscreenCanvas was passed", () => {
    const canvas = makeCanvas(1, 1, false);
    const element = toHTMLCanvasElement(canvas);
    expect(element).not.toBe(canvas);
    expect(element).toBeInstanceOf(HTMLCanvasElement);
  });
});
