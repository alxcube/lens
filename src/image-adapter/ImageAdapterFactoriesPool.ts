import type { Pool } from "../pool";
import type { ImageAdapterFactory } from "./ImageAdapterFactory";

/**
 * Image adapter factories pool.
 */
export type ImageAdapterFactoriesPool = Pool<ImageAdapterFactory<unknown>>;
