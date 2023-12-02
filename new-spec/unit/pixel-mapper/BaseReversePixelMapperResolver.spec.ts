import { beforeEach, describe, expect, it } from "vitest";
import {
  Affine,
  Arc,
  BaseReversePixelMapperResolver,
  isReversePixelMapper,
  Perspective,
  Viewport,
} from "../../../new-src";
import type { ReversePixelMapperResolver } from "../../../new-src";
import { testServiceContainer } from "../../testServiceContainer";

describe("BaseReversePixelMapperResolver class", () => {
  let viewport: Viewport;
  let resolver: ReversePixelMapperResolver;
  beforeEach(() => {
    viewport = Viewport.fromLiteral({ width: 100, height: 100 });
    resolver = testServiceContainer.resolve("ReversePixelMapperResolver");
  });

  it("should be BaseReversePixelMapperResolver instance", () => {
    expect(resolver).toBeInstanceOf(BaseReversePixelMapperResolver);
  });

  describe("resolve() method", () => {
    it("should return ReversePixelMapper", () => {
      expect(
        isReversePixelMapper(
          resolver.resolve("test-reverse-pixel-mapper", [], viewport)
        )
      ).toBe(true);
    });

    it("should resolve Perspective distortion mapper", () => {
      expect(
        resolver.resolve(
          "Perspective",
          [0, 0, 0, 0, 0, 99, 0, 80, 99, 0, 99, 0, 99, 99, 99, 80],
          viewport
        )
      ).toBeInstanceOf(Perspective);
    });

    it("should resolve PerspectiveProjection distortion mapper", () => {
      expect(
        resolver.resolve(
          "PerspectiveProjection",
          [1, 0, 0, 0, 1, 0, 0, 0],
          viewport
        )
      ).toBeInstanceOf(Perspective);
    });

    it("should resolve Affine distortion mapper", () => {
      expect(resolver.resolve("Affine", [0, 0, 0, 0], viewport)).toBeInstanceOf(
        Affine
      );
    });

    it("should resolve AffineProjection distortion mapper", () => {
      expect(
        resolver.resolve("AffineProjection", [1, 0, 0, 1, 0, 0], viewport)
      ).toBeInstanceOf(Affine);
    });

    it("should resolve Arc distortion mapper", () => {
      expect(resolver.resolve("Arc", [90], viewport)).toBeInstanceOf(Arc);
    });
  });
});
