import type { ServiceProvider, ServiceContainer } from "../service-container";
import type { ReversePixelMapperFactoriesPool } from "./ReversePixelMapperFactoriesPool";
import { BasePool } from "../pool";
import { Distortion } from "./Distortion";
import {
  ArcFactory,
  AffineFactory,
  AffineProjectionFactory,
  PerspectiveFactory,
  PerspectiveProjectionFactory,
} from "./distortions";
import { BaseReversePixelMapperResolver } from "./BaseReversePixelMapperResolver";

/**
 * Pixel mapping service provider.
 * @internal
 */
export const pixelMappingProvider: ServiceProvider = {
  /**
   * Registers entities, related to pixel mapping, in service container.
   *
   * @param container
   */
  register(container: ServiceContainer) {
    const pool: ReversePixelMapperFactoriesPool = new BasePool();
    pool.add(Distortion.ARC, new ArcFactory());
    pool.add(Distortion.AFFINE, new AffineFactory());
    pool.add(Distortion.AFFINE_PROJECTION, new AffineProjectionFactory());
    pool.add(Distortion.PERSPECTIVE, new PerspectiveFactory());
    pool.add(
      Distortion.PERSPECTIVE_PROJECTION,
      new PerspectiveProjectionFactory()
    );
    container.register("ReversePixelMapperFactoriesPool", pool);

    container.register("ReversePixelMapperResolver", (c) => {
      return new BaseReversePixelMapperResolver(
        c.resolve("ReversePixelMapperFactoriesPool")
      );
    });
  },
};
