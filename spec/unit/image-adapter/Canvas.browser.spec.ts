import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Canvas, makeCanvas, preloadHtmlImage, Viewport } from "../../../src";
import { createCheckerBoardImage } from "../../helper/createCheckerBoardImage";
// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-ignore
import rosePng from "../../fixtures/rose.png";

describe("Canvas class", () => {
  let image: OffscreenCanvas;
  let canvas: Canvas;
  beforeEach(() => {
    image = createCheckerBoardImage(true, 2, 10, "#000", "#fff");
    canvas = new Canvas(image);
  });

  describe("createFromImage() static method", () => {
    it("should create Canvas instance from canvas", () => {
      expect(Canvas.createFromImage(image)).toBeInstanceOf(Canvas);
    });

    it("should create Canvas instance from HTMLImageElement", async () => {
      const img = await preloadHtmlImage(rosePng);
      expect(Canvas.createFromImage(img)).toBeInstanceOf(Canvas);
    });
  });

  describe("createFromUrl() static method", () => {
    it("should return promise of Canvas instance from image url", async () => {
      expect(await Canvas.createFromUrl(rosePng)).toBeInstanceOf(Canvas);
    });
  });

  describe("createFromBlob() static method", () => {
    it("should return promise of Canvas instance from Blob object", async () => {
      const response = await fetch(rosePng);
      const blob = await response.blob();
      const instance = await Canvas.createFromBlob(blob);
      expect(instance).toBeInstanceOf(Canvas);
    });
  });

  describe("getImagePixelColor() method", () => {
    it("should return canvas pixel color", () => {
      expect(canvas.getPixelColor(0, 0)).toEqual([0, 0, 0, 255]);
      expect(canvas.getPixelColor(10, 0)).toEqual([255, 255, 255, 255]);
    });
  });

  describe("setImagePixelColor() method", () => {
    it("should set image pixel color", () => {
      const color = [255, 127, 63, 127] as const;
      canvas.setPixelColor(0, 0, color);
      expect(canvas.getPixelColor(0, 0)).toEqual(color);
    });
  });

  describe("getAverageColor() method", () => {
    it("should return grey color for checker board image", () => {
      // Black/white average is 127.5. Whether it rounds to 127 or 128 depends
      // on the browser's canvas backend (headless Chrome rasterizes in
      // software and gives 127, GPU-backed canvas gives 128).
      const [r, g, b, a] = canvas.getAverageColor();
      for (const channel of [r, g, b]) {
        expect(channel).toBeGreaterThanOrEqual(127);
        expect(channel).toBeLessThanOrEqual(128);
      }
      expect(a).toBe(255);
    });
  });

  describe("getResource() method", () => {
    it("should return promise of OffscreenCanvas of HTMLCanvasElement", () => {
      const resource = canvas.getResource();
      expect(
        resource instanceof OffscreenCanvas ||
          resource instanceof HTMLCanvasElement
      ).toBe(true);
    });
  });

  describe("getBlank() method", () => {
    it("should return instance of Canvas with blank image", () => {
      const vp = Viewport.fromLiteral({ width: 2, height: 2 });
      const blank = canvas.getBlank(vp);
      expect(blank).toBeInstanceOf(Canvas);
      const resource = blank.getResource();
      const context = resource.getContext("2d") as
        | OffscreenCanvasRenderingContext2D
        | CanvasRenderingContext2D;
      const imageData = context.getImageData(
        0,
        0,
        resource.width,
        resource.height
      );
      for (let y = 0; y < resource.height; y++) {
        for (let x = 0; x < resource.width; x++) {
          const offset = y * resource.width + x;
          for (let i = 0; i < 4; i++) {
            expect(imageData.data[offset + i]).toBe(0);
          }
        }
      }
    });

    it("should return instance with underlying resource of type OffscreenCanvas if underlying instance of current adapter is OffscreenCanvas", () => {
      const instance = new Canvas(makeCanvas(1, 1, false));
      const blank = instance.getBlank(
        Viewport.fromLiteral({ width: 1, height: 1 })
      );
      const resource = blank.getResource();
      expect(resource).toBeInstanceOf(OffscreenCanvas);
    });

    it("should return instance with underlying resource of type HTMLCanvasElement if underlying instance of current adapter is HTMLCanvasElement", async () => {
      const instance = new Canvas(makeCanvas(1, 1, true));
      const blank = await instance.getBlank(
        Viewport.fromLiteral({ width: 1, height: 1 })
      );
      const resource = blank.getResource();
      expect(resource).toBeInstanceOf(HTMLCanvasElement);
    });
  });

  describe("scale() method", () => {
    it("should return instance with underlying resource of type OffscreenCanvas if underlying instance of current adapter is OffscreenCanvas", () => {
      const instance = new Canvas(makeCanvas(1, 1, false));
      const scaled = instance.scale(2);
      const resource = scaled.getResource();
      expect(resource).toBeInstanceOf(OffscreenCanvas);
    });

    it("should return instance with underlying resource of type HTMLCanvasElement if underlying instance of current adapter is HTMLCanvasElement", () => {
      const instance = new Canvas(makeCanvas(1, 1, true));
      const scaled = instance.scale(2);
      const resource = scaled.getResource();
      expect(resource).toBeInstanceOf(HTMLCanvasElement);
    });
  });

  describe("isOffscreen() method", () => {
    afterEach(() => {
      vi.unstubAllGlobals();
    });

    it("should return true for OffscreenCanvas and false for HTMLCanvasElement", () => {
      expect(canvas.isOffscreen()).toBe(true);
      expect(new Canvas(makeCanvas(2, 2, true)).isOffscreen()).toBe(false);
    });

    // Regression: `typeof OffscreenCanvas !== undefined` was always true, so
    // the instanceof check ran (and threw) where OffscreenCanvas is missing.
    it("should return false without throwing when OffscreenCanvas is not available", () => {
      const htmlCanvas = new Canvas(makeCanvas(2, 2, true));
      vi.stubGlobal("OffscreenCanvas", undefined);
      expect(() => htmlCanvas.isOffscreen()).not.toThrow();
      expect(htmlCanvas.isOffscreen()).toBe(false);
    });
  });
});
