import { describe, expect, it } from "vitest";
import { createCheckerBoardImage } from "./createCheckerBoardImage";

describe("createCheckerBoardImage() function", () => {
  it("should return HTMLCanvasElement when first argument is false", () => {
    expect(createCheckerBoardImage(false)).toBeInstanceOf(HTMLCanvasElement);
  });

  it("should return OffscreenCanvas when first argument is true", () => {
    expect(createCheckerBoardImage(true)).toBeInstanceOf(OffscreenCanvas);
  });

  it("should create 80x80 image if 'cellsPerDimension' and 'cellSide' arguments are omitted", () => {
    const image = createCheckerBoardImage(true);
    expect(image.width).toBe(80);
    expect(image.height).toBe(80);
  });

  it("should create black and white checkerboard pattern with cell size of 10x10 px with first cell of black color when omitted all arguments except first one", () => {
    const image = createCheckerBoardImage(true);
    const context = image.getContext("2d");
    if (!context) {
      expect.fail("No context");
    }
    const imageData = context.getImageData(0, 0, image.width, image.height);
    const firstCellColor = Array.prototype.slice.call(
      imageData.data,
      0,
      4
    ) as number[];
    expect(firstCellColor).toEqual([0, 0, 0, 255]);

    const secondCellColor = Array.prototype.slice.call(
      imageData.data,
      40,
      44
    ) as number[];
    expect(secondCellColor).toEqual([255, 255, 255, 255]);
  });

  it("should create image of given count of cells per side if 'cellsPerSide' argument is given", () => {
    const image = createCheckerBoardImage(true, 1);
    expect(image.width).toBe(10);
    expect(image.height).toBe(10);
  });

  it("should create image with cells of given size if 'cellSize' argument is given", () => {
    const image = createCheckerBoardImage(true, 1, 5);
    expect(image.width).toBe(5);
    expect(image.height).toBe(5);
  });

  it("should create image with given cell colors", () => {
    const firstColor = "#f00";
    const secondColor = "#0f0";
    const image = createCheckerBoardImage(true, 2, 1, firstColor, secondColor);
    const context = image.getContext("2d");
    if (!context) {
      expect.fail("No context");
    }
    const imageData = context.getImageData(0, 0, image.width, image.height);
    const firstCellColor = Array.prototype.slice.call(
      imageData.data,
      0,
      4
    ) as number[];
    expect(firstCellColor).toEqual([255, 0, 0, 255]);

    const secondCellColor = Array.prototype.slice.call(
      imageData.data,
      4,
      8
    ) as number[];
    expect(secondCellColor).toEqual([0, 255, 0, 255]);
  });
});
