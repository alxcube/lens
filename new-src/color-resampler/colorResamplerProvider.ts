import type { ServiceProvider, ServiceContainer } from "../service-container";
import type { ColorResamplerFactoriesPool } from "./ColorResamplerFactoriesPool";
import { BasePool } from "../pool";
import { EwaResamplerFactory } from "./EwaResamplerFactory";
import { PointResamplerFactory } from "./PointResamplerFactory";
import { BaseColorResamplerResolver } from "./BaseColorResamplerResolver";

export const colorResamplerProvider: ServiceProvider = {
  register(container: ServiceContainer) {
    const pool: ColorResamplerFactoriesPool = new BasePool();
    pool.add("ewa", new EwaResamplerFactory());
    pool.add("point", new PointResamplerFactory());
    container.register("ColorResamplerFactoriesPool", pool);

    container.register("ColorResamplerResolver", (c) => {
      return new BaseColorResamplerResolver(
        c.resolve("ColorResamplerFactoriesPool"),
        c.resolve("ResampleFilterResolver")
      );
    });
  },
};
