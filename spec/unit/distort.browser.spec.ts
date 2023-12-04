import { beforeEach, describe, expect, it } from "vitest";
import { distort } from "../../src";
import { createCheckerBoardImage } from "../helper/createCheckerBoardImage";

describe("distort() function", () => {
  let image: OffscreenCanvas;
  beforeEach(() => {
    image = createCheckerBoardImage(true, 2, 10);
  });

  it("should distort image using Affine distortion", async () => {
    const result = await distort(image, "Affine", [0, 0, 0, 0, 0, 9, 0, 14], {
      viewport: "bestFit",
    });
    const viewport = result.image.getViewport();
    expect(viewport.x1).toBe(-1);
    expect(viewport.y1).toBe(-1);
    expect(viewport.x2).toBe(31);
    expect(viewport.y2).toBe(31);
  });
});
