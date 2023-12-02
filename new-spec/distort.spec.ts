import { beforeEach, describe, expect, it } from "vitest";
import { Arc, distort } from "../new-src";
import { createFakeImage } from "./mock/FakeImage";
import type { FakeImage } from "./mock/FakeImage";
import {
  createFakeImageAdapter,
  FakeImageAdapter,
} from "./mock/FakeImageAdapter";
import { FakeReversePixelMapper } from "./mock/FakeReversePixelMapper";
import "./testServiceContainer";

describe("distort() function", () => {
  let image: FakeImage;
  let imageAdapter: FakeImageAdapter;
  let mapper: FakeReversePixelMapper;
  beforeEach(() => {
    image = createFakeImage(300, 200);
    imageAdapter = createFakeImageAdapter(image);
    mapper = new FakeReversePixelMapper();
  });

  it("should return promise of Distortion result", async () => {
    const result = await distort(image, "Arc", [90]);
    expect(result.image).toBeInstanceOf(FakeImageAdapter);
    expect(result.distortion).toBeInstanceOf(Arc);
    expect(result.weightLookupTable).toBeDefined(); // should use ewa by default
    expect(result.startTimestamp).toBeTypeOf("number");
    expect(result.endTimestamp).toBeTypeOf("number");
    expect(result.duration).toBeTypeOf("number");
  });

  it("should accept ImageAdapter and ReversePixelMapper as arguments", async () => {
    const result = await distort(imageAdapter, mapper, {
      imageBackgroundColor: "transparent",
    });
    expect(result.image).toBeInstanceOf(FakeImageAdapter);
    expect(result.distortion).toBe(mapper);
  });
});
