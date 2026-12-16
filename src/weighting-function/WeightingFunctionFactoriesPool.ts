import type { WeightingFunctionFactory } from "./WeightingFunctionFactory";
import type { Pool } from "../pool";
import type { BlackmanFactory } from "./BlackmanFactory";
import type { BohmanFactory } from "./BohmanFactory";
import type { BoxFactory } from "./BoxFactory";
import type { CosineFactory } from "./CosineFactory";
import type { CubicBCFactory } from "./CubicBCFactory";
import type { CubicSplineFactory } from "./CubicSplineFactory";
import type { GaussianFactory } from "./GaussianFactory";
import type { HammingFactory } from "./HammingFactory";
import type { HannFactory } from "./HannFactory";
import type { JincFactory } from "./JincFactory";
import type { KaiserFactory } from "./KaiserFactory";
import type { LagrangeFactory } from "./LagrangeFactory";
import type { QuadraticFactory } from "./QuadraticFactory";
import type { SincFactory } from "./SincFactory";
import type { SincFastFactory } from "./SincFastFactory";
import type { TriangleFactory } from "./TriangleFactory";
import type { WelchFactory } from "./WelchFactory";
import { WeightingFunctionName } from "./WeightingFunctionName";

/**
 * Weighting function factories pool key map.
 */
export interface WeightingFunctionFactoriesPoolKeyMap {
  [WeightingFunctionName.BLACKMAN]: BlackmanFactory;
  [WeightingFunctionName.BOHMAN]: BohmanFactory;
  [WeightingFunctionName.BOX]: BoxFactory;
  [WeightingFunctionName.COSINE]: CosineFactory;
  [WeightingFunctionName.CUBIC_BC]: CubicBCFactory;
  [WeightingFunctionName.CUBIC_SPLINE]: CubicSplineFactory;
  [WeightingFunctionName.GAUSSIAN]: GaussianFactory;
  [WeightingFunctionName.HAMMING]: HammingFactory;
  [WeightingFunctionName.HANN]: HannFactory;
  [WeightingFunctionName.JINC]: JincFactory;
  [WeightingFunctionName.KAISER]: KaiserFactory;
  [WeightingFunctionName.LAGRANGE]: LagrangeFactory;
  [WeightingFunctionName.QUADRATIC]: QuadraticFactory;
  [WeightingFunctionName.SINC]: SincFactory;
  [WeightingFunctionName.SINC_FAST]: SincFastFactory;
  [WeightingFunctionName.TRIANGLE]: TriangleFactory;
  [WeightingFunctionName.WELCH]: WelchFactory;
  [key: string]: WeightingFunctionFactory;
}

/**
 * Utility type for inference of weighting function factory arguments type by its name.
 */
export type GetWeightingFunctionFactoryArgs<
  K extends keyof WeightingFunctionFactoriesPoolKeyMap | string,
> = K extends keyof WeightingFunctionFactoriesPoolKeyMap
  ? WeightingFunctionFactoriesPoolKeyMap[K] extends WeightingFunctionFactory<
      infer A
    >
    ? A
    : number[]
  : number[];

/**
 * Weighting function factories pool.
 */
export type WeightingFunctionFactoriesPool = Pool<
  WeightingFunctionFactory,
  WeightingFunctionFactoriesPoolKeyMap
>;
