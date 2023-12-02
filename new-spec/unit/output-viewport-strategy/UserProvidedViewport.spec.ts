import { beforeEach, describe, expect, it } from "vitest";
import { UserProvidedViewport, Viewport } from "../../../new-src";
import { createFakeImage } from "../../mock/FakeImage";
import { createFakeImageAdapter } from "../../mock/FakeImageAdapter";
import type { FakeImageAdapter } from "../../mock/FakeImageAdapter";
import { FakeReversePixelMapper } from "../../mock/FakeReversePixelMapper";

describe("UserProvidedViewport class", () => {
  let imageAdapter: FakeImageAdapter;
  let mapper: FakeReversePixelMapper;
  let strategy: UserProvidedViewport;
  beforeEach(() => {
    imageAdapter = createFakeImageAdapter(createFakeImage(10, 10));
    mapper = new FakeReversePixelMapper();
    strategy = new UserProvidedViewport();
  });

  it("should have 'priority' prop with value of 1", () => {
    expect(strategy.priority).toBe(1);
  });

  describe("match() method", () => {
    it("should return true if 'viewport' argument is set to Viewport or ViewportLiteral, and false otherwise", () => {
      expect(
        strategy.match(mapper, Viewport.fromLiteral({ width: 10, height: 20 }))
      ).toBe(true);
      expect(
        strategy.match(mapper, { width: 30, height: 40, x: 0, y: 0 })
      ).toBe(true);
      expect(strategy.match(mapper, "bestFit")).toBe(false);
      expect(strategy.match(mapper, true)).toBe(false);
    });
  });

  describe("getOutputViewport() method", () => {
    it("should create new viewport equal to provided one", () => {
      const vp = Viewport.fromLiteral({ width: 30, height: 40 });
      expect(strategy.getOutputViewport(imageAdapter, mapper, vp)).toEqual(vp);
    });
  });
});
