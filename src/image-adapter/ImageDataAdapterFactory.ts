import type { ImageAdapterFactory } from "./ImageAdapterFactory";
import type { ImageAdapter } from "./ImageAdapter";
import {
  ImageDataAdapter,
  type ImageDataLike,
  isImageDataLike,
} from "./ImageDataAdapter";

/**
 * ImageDataAdapter factory. Matches ImageDataLike resources only (see
 * isImageDataLike()), so canvases, HTML images and other adapters' resources
 * are never matched.
 */
export class ImageDataAdapterFactory implements ImageAdapterFactory<ImageDataLike> {
  /**
   * @inheritDoc
   */
  match(resource: unknown): boolean {
    return isImageDataLike(resource);
  }

  /**
   * @inheritDoc
   */
  create(resource: ImageDataLike): ImageAdapter<ImageDataLike> {
    return new ImageDataAdapter(resource);
  }
}
