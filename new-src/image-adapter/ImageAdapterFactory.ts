import type { ImageAdapter } from "./ImageAdapter";

export interface ImageAdapterFactory<ResourceType> {
  match(resource: unknown): boolean;
  create(resource: ResourceType): ImageAdapter<ResourceType>;
}
