import type { ServiceProvider, ServiceContainer } from "../service-container";
import type { WeightingFunctionFactoriesPool } from "./WeightingFunctionFactoriesPool";
import { BasePool } from "../pool";
import { BoxFactory } from "./BoxFactory";
import { CubicBCFactory } from "./CubicBCFactory";

export const weightingFunctionProvider: ServiceProvider = {
  register(container: ServiceContainer) {
    const pool: WeightingFunctionFactoriesPool = new BasePool();
    pool.add("Box", new BoxFactory());
    pool.add("CubicBC", new CubicBCFactory());
    container.register("WeightingFunctionFactoriesPool", pool);
  },
};
