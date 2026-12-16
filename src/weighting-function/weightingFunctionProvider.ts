import { BasePool } from "../pool";
import type { ServiceContainer, ServiceProvider } from "../service-container";
import { BlackmanFactory } from "./BlackmanFactory";
import { BohmanFactory } from "./BohmanFactory";
import { BoxFactory } from "./BoxFactory";
import { CosineFactory } from "./CosineFactory";
import { CubicBCFactory } from "./CubicBCFactory";
import { CubicSplineFactory } from "./CubicSplineFactory";
import { GaussianFactory } from "./GaussianFactory";
import { HammingFactory } from "./HammingFactory";
import { HannFactory } from "./HannFactory";
import { JincFactory } from "./JincFactory";
import { KaiserFactory } from "./KaiserFactory";
import { LagrangeFactory } from "./LagrangeFactory";
import { QuadraticFactory } from "./QuadraticFactory";
import { SincFactory } from "./SincFactory";
import { SincFastFactory } from "./SincFastFactory";
import { TriangleFactory } from "./TriangleFactory";
import { WelchFactory } from "./WelchFactory";
import type { WeightingFunctionFactoriesPool } from "./WeightingFunctionFactoriesPool";
import { WeightingFunctionName } from "./WeightingFunctionName";

/**
 * Weighting function service provider.
 * @internal
 */
export const weightingFunctionProvider: ServiceProvider = {
  /**
   * Registers weighting function related entities.
   *
   * @param container
   */
  register(container: ServiceContainer) {
    const pool: WeightingFunctionFactoriesPool = new BasePool();
    pool.add(WeightingFunctionName.BLACKMAN, new BlackmanFactory());
    pool.add(WeightingFunctionName.BOHMAN, new BohmanFactory());
    pool.add(WeightingFunctionName.BOX, new BoxFactory());
    pool.add(WeightingFunctionName.COSINE, new CosineFactory());
    pool.add(WeightingFunctionName.CUBIC_BC, new CubicBCFactory());
    pool.add(WeightingFunctionName.CUBIC_SPLINE, new CubicSplineFactory());
    pool.add(WeightingFunctionName.GAUSSIAN, new GaussianFactory());
    pool.add(WeightingFunctionName.HAMMING, new HammingFactory());
    pool.add(WeightingFunctionName.HANN, new HannFactory());
    pool.add(WeightingFunctionName.JINC, new JincFactory());
    pool.add(WeightingFunctionName.KAISER, new KaiserFactory());
    pool.add(WeightingFunctionName.LAGRANGE, new LagrangeFactory());
    pool.add(WeightingFunctionName.QUADRATIC, new QuadraticFactory());
    pool.add(WeightingFunctionName.SINC, new SincFactory());
    pool.add(WeightingFunctionName.SINC_FAST, new SincFastFactory());
    pool.add(WeightingFunctionName.TRIANGLE, new TriangleFactory());
    pool.add(WeightingFunctionName.WELCH, new WelchFactory());
    container.register("WeightingFunctionFactoriesPool", pool);
  },
};
