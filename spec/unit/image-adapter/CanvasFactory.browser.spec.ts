import { beforeEach, describe, expect, it } from "vitest";
import { Canvas, CanvasFactory } from "../../../src";

describe("CanvasFactory class", () => {
  let factory: CanvasFactory;
  beforeEach(() => {
    factory = new CanvasFactory();
  });

  describe("match() method", () => {
    it("should return true when passed HTMLCanvasElement", () => {
      const canvas = document.createElement("canvas");
      expect(factory.match(canvas)).toBe(true);
    });

    it("should return true when passed OffscreenCanvas", () => {
      const canvas = new OffscreenCanvas(1, 1);
      expect(factory.match(canvas)).toBe(true);
    });
  });

  describe("create() method", () => {
    it("should create instance of Canvas with given canvas as resource", async () => {
      const canvas = new OffscreenCanvas(1, 1);
      const instance = factory.create(canvas);
      expect(instance).toBeInstanceOf(Canvas);
      expect(await instance.getResource()).toBe(canvas);
    });
  });
});
