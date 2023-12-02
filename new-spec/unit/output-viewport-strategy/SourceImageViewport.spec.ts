import { beforeEach, describe, it, expect, vi } from "vitest";
import { SourceImageViewport, Viewport } from "../../../new-src";
import { createFakeImage } from "../../mock/FakeImage";
import {
  createFakeImageAdapter,
  FakeImageAdapter,
} from "../../mock/FakeImageAdapter";

describe("SourceImageViewport class", () => {
  let imageAdapter: FakeImageAdapter;
  let strategy: SourceImageViewport;
  beforeEach(() => {
    imageAdapter = createFakeImageAdapter(createFakeImage(10, 10));
    strategy = new SourceImageViewport();
  });

  it("should have 'priority' prop with value of 3", () => {
    expect(strategy.priority).toBe(3);
  });

  describe("match() method", () => {
    it("should return true", () => {
      expect(strategy.match()).toBe(true);
    });
  });

  describe("getOutputViewport() method", () => {
    it("should call ImageAdapter.getViewport() method", () => {
      const spy = vi.spyOn(imageAdapter, "getViewport");
      expect(strategy.getOutputViewport(imageAdapter)).toBeInstanceOf(Viewport);
      expect(spy).toHaveBeenCalled();
    });
  });
});
