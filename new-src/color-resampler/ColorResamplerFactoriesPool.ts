import type { Pool } from "../pool/Pool";
import type { ColorResamplerFactory } from "./ColorResamplerFactory";
import { EwaResamplerFactory } from "./EwaResamplerFactory";
import { PointResamplerFactory } from "./PointResamplerFactory";

export interface ColorResamplerFactoriesPoolKeyMap {
  ewa: EwaResamplerFactory;
  point: PointResamplerFactory;
  [key: string]: ColorResamplerFactory;
}

export type ColorResamplerFactoriesPool = Pool<
  ColorResamplerFactory,
  ColorResamplerFactoriesPoolKeyMap
>;
