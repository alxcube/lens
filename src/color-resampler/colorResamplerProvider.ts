import type { ServiceProvider, ServiceContainer } from "../service-container";
import type { ColorResamplerFactoriesPool } from "./ColorResamplerFactoriesPool";
import { BasePool } from "../pool";
import { EwaResamplerFactory } from "./EwaResamplerFactory";
import { PointResamplerFactory } from "./PointResamplerFactory";
import { BaseColorResamplerResolver } from "./BaseColorResamplerResolver";

/**
 * Color Resampling service provider.
 * @internal
 */
export const colorResamplerProvider: ServiceProvider = {
  /**
   * Registers entities, related to color resampling in service container.
   *
   * @param container
   */
  register(container: ServiceContainer) {
    // Bind the pool eagerly, so backup() / restore() keep it like any other
    // service. It is built on first resolve (using the ColorInterpolatorFactory
    // registered by then) and reused, like the other pools.
    let pool: ColorResamplerFactoriesPool | undefined;
    container.register("ColorResamplerFactoriesPool", (c) => {
      if (!pool) {
        const colorInterpolatorFactory = c.resolve("ColorInterpolatorFactory");
        // Add built-in color resampler factories to the pool.
        pool = new BasePool();
        pool.add("ewa", new EwaResamplerFactory(colorInterpolatorFactory));
        pool.add("point", new PointResamplerFactory(colorInterpolatorFactory));
      }
      return pool;
    });

    // Register default color resampler resolver in service container.
    container.register("ColorResamplerResolver", (c) => {
      return new BaseColorResamplerResolver(
        c.resolve("ColorResamplerFactoriesPool"),
        c.resolve("ResampleFilterResolver")
      );
    });
  },
};
