import type { ServiceProvider } from "../service-container/ServiceProvider";
import type { ServiceContainer } from "../service-container/ServiceContainer";
import type { ReversePixelMapperFactoriesPool } from "./ReversePixelMapperFactoriesPool";
import { BasePool } from "../pool/BasePool";
import { Distortion } from "./Distortion";
import { ArcFactory } from "./distortions/arc";
import { AffineFactory, AffineProjectionFactory } from "./distortions/affine";
import {
  PerspectiveFactory,
  PerspectiveProjectionFactory,
} from "./distortions/perspective";
import { BaseReversePixelMapperResolver } from "./BaseReversePixelMapperResolver";

export const pixelMappingProvider: ServiceProvider = {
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
