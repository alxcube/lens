import type { ServiceProvider, ServiceContainer } from "../service-container";
import type { ResampleFilterPresetsPool } from "./ResampleFilterPresetsPool";
import { BasePool } from "../pool";
import { BaseResampleFilterFactory } from "./BaseResampleFilterFactory";
import { BaseResampleFilterResolver } from "./BaseResampleFilterResolver";
import { createFilterPresets } from "./filterPresets";

/**
 * Resample filter service provider.
 * @internal
 */
export const resampleFilterProvider: ServiceProvider = {
  /**
   * Registers entities, related to resample filter, in service container.
   *
   * @param container
   */
  register(container: ServiceContainer) {
    const pool: ResampleFilterPresetsPool = new BasePool();

    // Register filter presets
    for (const [name, preset] of Object.entries(createFilterPresets())) {
      pool.add(name, preset);
    }

    container.register("ResampleFilterPresetsPool", pool);

    container.register("ResampleFilterFactory", (c) => {
      return new BaseResampleFilterFactory(
        c.resolve("WeightingFunctionFactoriesPool")
      );
    });

    container.register("ResampleFilterResolver", (c) => {
      return new BaseResampleFilterResolver(
        c.resolve("ResampleFilterPresetsPool"),
        c.resolve("ResampleFilterFactory")
      );
    });
  },
};
