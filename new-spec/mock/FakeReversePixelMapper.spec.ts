import { beforeEach, describe, expect, it } from "vitest";
import {
  isBestFitReversePixelMapper,
  isEwaReversePixelMapper,
  isReversePixelMapper,
  Viewport,
} from "../../new-src";
import type { FakeReversePixelMapper } from "./FakeReversePixelMapper";
import { FakeReversePixelMapperFactory } from "./FakeReversePixelMapperFactory";

describe("FakeReversePixelMapper class", () => {
  let mapper: FakeReversePixelMapper;
  beforeEach(() => {
    mapper = new FakeReversePixelMapperFactory().create();
  });

  it("should be ReversePixelMapper", () => {
    expect(isReversePixelMapper(mapper)).toBe(true);
  });

  it("should be EwaReversePixelMapper", () => {
    expect(isEwaReversePixelMapper(mapper)).toBe(true);
  });

  it("should be BestFitReversePixelMapper", () => {
    expect(isBestFitReversePixelMapper(mapper)).toBe(true);
  });

  it("should have property 'isConstantPartialDerivatives' with value of true", () => {
    expect(mapper.isConstantPartialDerivatives).toBe(true);
  });

  describe("reverseMap() method", () => {
    it("should return equal Point", () => {
      const point = [10, 46] as const;
      expect(mapper.reverseMap(...point)).toEqual(point);
    });
  });

  describe("getValidity() method", () => {
    it("should return 1", () => {
      expect(mapper.getValidity()).toBe(1);
    });
  });

  describe("getPartialDerivatives() method", () => {
    it("should return [1, 0, 0, 1]", () => {
      expect(mapper.getPartialDerivatives()).toEqual([1, 0, 0, 1]);
    });
  });

  describe("forwardMap() method", () => {
    it("should return equal Point", () => {
      const point = [0.33, 1.35] as const;
      expect(mapper.forwardMap(...point)).toEqual(point);
    });
  });

  describe("getBestFitViewport() method", () => {
    it("should return Viewport", () => {
      const vp = Viewport.fromLiteral({ width: 100, height: 100 });
      expect(mapper.getBestFitViewport(vp)).toBeInstanceOf(Viewport);
    });
  });
});
