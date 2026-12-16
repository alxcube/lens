import { BasePool } from "../pool";
import type { ServiceContainer, ServiceProvider } from "../service-container";
import { BaseReversePixelMapperResolver } from "./BaseReversePixelMapperResolver";
import { Distortion } from "./Distortion";
import {
  AffineFactory,
  AffineProjectionFactory,
  ArcFactory,
  BarrelFactory,
  BarrelInverseFactory,
  BilinearForwardFactory,
  BilinearReverseFactory,
  Cylinder2PlaneFactory,
  DePolarFactory,
  PerspectiveFactory,
  PerspectiveProjectionFactory,
  Plane2CylinderFactory,
  PolarFactory,
  PolynomialFactory,
  RigidAffineFactory,
  ScaleRotateTranslateFactory,
  ShepardsFactory,
} from "./distortions";
import type { ReversePixelMapperFactoriesPool } from "./ReversePixelMapperFactoriesPool";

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
    pool.add(Distortion.POLYNOMIAL, new PolynomialFactory());
    const scaleRotateTranslateFactory = new ScaleRotateTranslateFactory();
    pool.add(Distortion.SCALE_ROTATE_TRANSLATE, scaleRotateTranslateFactory);
    pool.add(Distortion.SRT, scaleRotateTranslateFactory);
    pool.add(Distortion.RIGID_AFFINE, new RigidAffineFactory());
    pool.add(Distortion.BILINEAR_FORWARD, new BilinearForwardFactory());
    pool.add(Distortion.BILINEAR_REVERSE, new BilinearReverseFactory());
    pool.add(Distortion.BARREL, new BarrelFactory());
    pool.add(Distortion.BARREL_INVERSE, new BarrelInverseFactory());
    pool.add(Distortion.POLAR, new PolarFactory());
    pool.add(Distortion.DE_POLAR, new DePolarFactory());
    pool.add(Distortion.CYLINDER_TO_PLANE, new Cylinder2PlaneFactory());
    pool.add(Distortion.PLANE_TO_CYLINDER, new Plane2CylinderFactory());
    pool.add(Distortion.SHEPARDS, new ShepardsFactory());
    container.register("ReversePixelMapperFactoriesPool", pool);

    container.register("ReversePixelMapperResolver", (c) => {
      return new BaseReversePixelMapperResolver(
        c.resolve("ReversePixelMapperFactoriesPool")
      );
    });
  },
};
