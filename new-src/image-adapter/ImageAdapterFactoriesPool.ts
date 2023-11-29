import type { Pool } from "../pool/Pool";
import type { ImageAdapterFactory } from "./ImageAdapterFactory";

export type ImageAdapterFactoriesPool = Pool<ImageAdapterFactory<unknown>>;
