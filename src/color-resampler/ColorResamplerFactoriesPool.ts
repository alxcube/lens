import type { Pool } from "../pool";
import type { ColorResamplerFactory } from "./ColorResamplerFactory";
import type { EwaResamplerFactory } from "./EwaResamplerFactory";
import type { PointResamplerFactory } from "./PointResamplerFactory";

/**
 * Key map of color resampler factories pool.
 */
export interface ColorResamplerFactoriesPoolKeyMap {
  ewa: EwaResamplerFactory;
  point: PointResamplerFactory;
  [key: string]: ColorResamplerFactory;
}

/**
 * Color resampler factories pool.
 */
export type ColorResamplerFactoriesPool = Pool<
  ColorResamplerFactory,
  ColorResamplerFactoriesPoolKeyMap
>;
