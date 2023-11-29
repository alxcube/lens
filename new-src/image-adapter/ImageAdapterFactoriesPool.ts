import type { Pool } from "../pool";
import type { ImageAdapterFactory } from "./ImageAdapterFactory";

export type ImageAdapterFactoriesPool = Pool<ImageAdapterFactory<unknown>>;
