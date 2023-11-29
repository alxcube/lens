import type { Pool } from "../pool";
import type { ColorResamplerFactory } from "./ColorResamplerFactory";
import type { EwaResamplerFactory } from "./EwaResamplerFactory";
import type { PointResamplerFactory } from "./PointResamplerFactory";

export interface ColorResamplerFactoriesPoolKeyMap {
  ewa: EwaResamplerFactory;
  point: PointResamplerFactory;
  [key: string]: ColorResamplerFactory;
}

export type ColorResamplerFactoriesPool = Pool<
  ColorResamplerFactory,
  ColorResamplerFactoriesPoolKeyMap
>;
