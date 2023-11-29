import type { ImageAdapter } from "./ImageAdapter";

export interface ImageAdapterResolver {
  resolve<ResourceType>(resource: ResourceType): ImageAdapter<ResourceType>;
}
