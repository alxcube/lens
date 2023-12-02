import { beforeEach, describe, expect, it } from "vitest";
import { BaseOutputViewportResolver, Viewport } from "../../../new-src";
import type { OutputViewportResolver } from "../../../new-src";
import { createFakeImage } from "../../mock/FakeImage";
import {
  createFakeImageAdapter,
  FakeImageAdapter,
} from "../../mock/FakeImageAdapter";
import { FakeReversePixelMapper } from "../../mock/FakeReversePixelMapper";
import { testServiceContainer } from "../../testServiceContainer";

describe("BaseOutputViewportResolver class", () => {
  let imageAdapter: FakeImageAdapter;
  let mapper: FakeReversePixelMapper;
  let resolver: OutputViewportResolver;
  beforeEach(() => {
    imageAdapter = createFakeImageAdapter(createFakeImage(10, 10));
    mapper = new FakeReversePixelMapper();
    resolver = testServiceContainer.resolve("OutputViewportResolver");
  });

  it("should be instance of BaseOutputViewportResolver", () => {
    expect(resolver).toBeInstanceOf(BaseOutputViewportResolver);
  });

  describe("resolve() method", () => {
    it("should return Viewport", () => {
      expect(
        resolver.resolve(imageAdapter, mapper, { width: 10, height: 30 })
      ).toBeInstanceOf(Viewport);

      expect(resolver.resolve(imageAdapter, mapper, "bestFit")).toBeInstanceOf(
        Viewport
      );

      expect(resolver.resolve(imageAdapter, mapper, false)).toBeInstanceOf(
        Viewport
      );
    });
  });
});
