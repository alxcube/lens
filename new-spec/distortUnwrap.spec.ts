import { describe, expect, beforeEach, it } from "vitest";
import { distortUnwrap } from "../new-src";
import { createFakeImage, FakeImage } from "./mock/FakeImage";
import {
  createFakeImageAdapter,
  FakeImageAdapter,
} from "./mock/FakeImageAdapter";
import { FakeReversePixelMapper } from "./mock/FakeReversePixelMapper";
import "./testServiceContainer";

describe("distortUnwrap() function", () => {
  let image: FakeImage;
  let imageAdapter: FakeImageAdapter;
  let mapper: FakeReversePixelMapper;
  beforeEach(() => {
    image = createFakeImage(300, 200);
    imageAdapter = createFakeImageAdapter(image);
    mapper = new FakeReversePixelMapper();
  });

  it("should return distorted image resource", async () => {
    expect(await distortUnwrap(image, "Affine", [0, 0, 10, 10])).toBeInstanceOf(
      FakeImage
    );
  });

  it("should accept ImageAdapter and ReversePixelMapper as arguments", async () => {
    expect(await distortUnwrap(imageAdapter, mapper)).toBeInstanceOf(FakeImage);
  });
});
