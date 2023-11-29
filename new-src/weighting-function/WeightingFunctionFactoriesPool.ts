import type { WeightingFunctionFactory } from "./WeightingFunctionFactory";
import type { Pool } from "../pool/Pool";
import { BoxFactory } from "./BoxFactory";
import { CubicBCFactory } from "./CubicBCFactory";

export interface WeightingFunctionFactoriesPoolKeyMap {
  Box: BoxFactory;
  CubicBC: CubicBCFactory;
  [key: string]: WeightingFunctionFactory;
}

export type GetWeightingFunctionFactoryArgs<
  K extends keyof WeightingFunctionFactoriesPoolKeyMap | string
> = K extends keyof WeightingFunctionFactoriesPoolKeyMap
  ? WeightingFunctionFactoriesPoolKeyMap[K] extends WeightingFunctionFactory<
      infer A
    >
    ? A
    : number[]
  : number[];

export type WeightingFunctionFactoriesPool = Pool<
  WeightingFunctionFactory,
  WeightingFunctionFactoriesPoolKeyMap
>;
