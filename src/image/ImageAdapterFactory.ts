import type { ImageAdapter } from "./ImageAdapter";

/**
 * Image adapter factory. Receives image resource as its only argument and should return corresponding image adapter
 * or promise resolving such adapter.
 *
 * @category Image Adapter
 * @public
 */
export type ImageAdapterFactory<
  ConcreteAdapter extends ImageAdapter<ConcreteAdapter> = ImageAdapter<any> // eslint-disable-line
> = (
  resource: any
) => ImageAdapter<ConcreteAdapter> | Promise<ImageAdapter<ConcreteAdapter>>;
