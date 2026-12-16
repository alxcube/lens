import type { ReversePixelMapperFactory } from "./ReversePixelMapperFactory";
import type { Pool } from "../pool";
import { Distortion } from "./Distortion";
import {
  type AffineFactory,
  type AffineProjectionFactory,
  type ArcFactory,
  type BarrelFactory,
  type BarrelInverseFactory,
  type BilinearForwardFactory,
  type BilinearReverseFactory,
  type Cylinder2PlaneFactory,
  type DePolarFactory,
  type PerspectiveFactory,
  type PerspectiveProjectionFactory,
  type Plane2CylinderFactory,
  type PolarFactory,
  PolynomialFactory,
  type RigidAffineFactory,
  type ScaleRotateTranslateFactory,
  type ShepardsFactory,
} from "./distortions";

/**
 * Reverse pixel mapper factories pool key map.
 */
export interface ReversePixelMapperFactoriesPoolKeyMap {
  /**
   * Arc distortion.
   */
  [Distortion.ARC]: ArcFactory;

  /**
   * Affine distortion.
   */
  [Distortion.AFFINE]: AffineFactory;

  /**
   * AffineProjection distortion.
   */
  [Distortion.AFFINE_PROJECTION]: AffineProjectionFactory;

  /**
   * Perspective distortion.
   */
  [Distortion.PERSPECTIVE]: PerspectiveFactory;

  /**
   * PerspectiveProjection distortion.
   */
  [Distortion.PERSPECTIVE_PROJECTION]: PerspectiveProjectionFactory;

  /**
   * Polynomial distortion.
   */
  [Distortion.POLYNOMIAL]: PolynomialFactory;

  /**
   * ScaleRotateTranslate distortion.
   */
  [Distortion.SCALE_ROTATE_TRANSLATE]: ScaleRotateTranslateFactory;

  /**
   * ScaleRotateTranslate distortion, ImageMagick's short name.
   */
  [Distortion.SRT]: ScaleRotateTranslateFactory;

  /**
   * RigidAffine distortion.
   */
  [Distortion.RIGID_AFFINE]: RigidAffineFactory;

  /**
   * BilinearForward distortion.
   */
  [Distortion.BILINEAR_FORWARD]: BilinearForwardFactory;

  /**
   * BilinearReverse distortion.
   */
  [Distortion.BILINEAR_REVERSE]: BilinearReverseFactory;

  /**
   * Barrel distortion.
   */
  [Distortion.BARREL]: BarrelFactory;

  /**
   * BarrelInverse distortion.
   */
  [Distortion.BARREL_INVERSE]: BarrelInverseFactory;

  /**
   * Polar distortion.
   */
  [Distortion.POLAR]: PolarFactory;

  /**
   * DePolar distortion.
   */
  [Distortion.DE_POLAR]: DePolarFactory;

  /**
   * Cylinder2Plane distortion.
   */
  [Distortion.CYLINDER_TO_PLANE]: Cylinder2PlaneFactory;

  /**
   * Plane2Cylinder distortion.
   */
  [Distortion.PLANE_TO_CYLINDER]: Plane2CylinderFactory;

  /**
   * Shepards distortion.
   */
  [Distortion.SHEPARDS]: ShepardsFactory;

  /**
   * Custom ReversePixelMapperFactory.
   */
  [key: Distortion | string]: ReversePixelMapperFactory;
}

/**
 * Reverse pixel mapper factories pool.
 */
export type ReversePixelMapperFactoriesPool = Pool<
  ReversePixelMapperFactory,
  ReversePixelMapperFactoriesPoolKeyMap
>;

/**
 * Utility type to infer ReversePixelMapperFactory args type by its name.
 */
export type GetReversePixelMapperFactoryArgs<
  T extends keyof ReversePixelMapperFactoriesPoolKeyMap | string,
> = T extends keyof ReversePixelMapperFactoriesPoolKeyMap
  ? ReversePixelMapperFactoriesPoolKeyMap[T] extends ReversePixelMapperFactory<
      infer A
    >
    ? A
    : number[]
  : number[];
