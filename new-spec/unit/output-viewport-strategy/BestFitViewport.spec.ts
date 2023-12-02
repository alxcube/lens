import { describe, beforeEach, expect, it, vi } from "vitest";
import { BestFitViewport, Viewport } from "../../../new-src";
import { createFakeImage } from "../../mock/FakeImage";
import {
  createFakeImageAdapter,
  FakeImageAdapter,
} from "../../mock/FakeImageAdapter";
import { FakeReversePixelMapper } from "../../mock/FakeReversePixelMapper";
import { testServiceContainer } from "../../testServiceContainer";

describe("BestFitViewport class", () => {
  let imageAdapter: FakeImageAdapter;
  let mapper: FakeReversePixelMapper;
  let strategy: BestFitViewport;
  beforeEach(() => {
    imageAdapter = createFakeImageAdapter(createFakeImage(10, 10));
    mapper = new FakeReversePixelMapper();
    strategy = new BestFitViewport();
  });

  it("should have 'priority' prop with value of 2", () => {
    expect(strategy.priority).toBe(2);
  });

  describe("match() method", () => {
    it("should return true if 'viewport' argument is set to true, to 'bestFit' or reversePixelMapper forces best-fit viewport", () => {
      expect(strategy.match(mapper, "bestFit")).toBe(true);
      expect(strategy.match(mapper, true)).toBe(true);
      expect(
        strategy.match(
          testServiceContainer
            .resolve("ReversePixelMapperResolver")
            .resolve("Arc", [90], imageAdapter.getViewport()),
          false
        )
      ).toBe(true);
      expect(strategy.match(mapper, { width: 10, height: 10 })).toBe(false);

      // if reverse pixel mapper is not BestFitReversePixelMapper should return false
      // eslint-disable-next-line @typescript-eslint/ban-ts-comment
      // @ts-ignore
      mapper.getBestFitViewport = undefined;
      expect(strategy.match(mapper, "bestFit")).toBe(false);
    });
  });

  describe("getOutputViewport() method", () => {
    it("should call getBestFitViewport() method on ReversePixelMapper instance", () => {
      const spy = vi.spyOn(mapper, "getBestFitViewport");
      expect(strategy.getOutputViewport(imageAdapter, mapper)).toBeInstanceOf(
        Viewport
      );
      expect(spy).toHaveBeenCalled();
    });
  });
});
