import type { ImageAdapter, ImageAdapterFactory } from "../../new-src";
import { FakeImage } from "./FakeImage";
import { createFakeImageAdapter } from "./FakeImageAdapter";

export class FakeImageAdapterFactory implements ImageAdapterFactory<FakeImage> {
  match(resource: unknown): boolean {
    return resource instanceof FakeImage;
  }

  create(resource: FakeImage): ImageAdapter<FakeImage> {
    return createFakeImageAdapter(resource);
  }
}
