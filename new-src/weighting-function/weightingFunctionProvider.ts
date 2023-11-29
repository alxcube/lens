import type { ServiceProvider } from "../service-container/ServiceProvider";
import type { ServiceContainer } from "../service-container/ServiceContainer";
import type { WeightingFunctionFactoriesPool } from "./WeightingFunctionFactoriesPool";
import { BasePool } from "../pool/BasePool";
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
