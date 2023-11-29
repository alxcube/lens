import type { ReversePixelMapperFactory } from "./ReversePixelMapperFactory";
import type { Pool } from "../pool/Pool";
import { Distortion } from "./Distortion";
import { AffineFactory, AffineProjectionFactory } from "./distortions/affine";
import { ArcFactory } from "./distortions/arc";
import {
  PerspectiveFactory,
  PerspectiveProjectionFactory,
} from "./distortions/perspective";

export interface ReversePixelMapperFactoriesPoolKeyMap {
  [Distortion.ARC]: ArcFactory;
  [Distortion.AFFINE]: AffineFactory;
  [Distortion.AFFINE_PROJECTION]: AffineProjectionFactory;
  [Distortion.PERSPECTIVE]: PerspectiveFactory;
  [Distortion.PERSPECTIVE_PROJECTION]: PerspectiveProjectionFactory;
  [key: Distortion | string]: ReversePixelMapperFactory;
}

export type GetReversePixelMapperFactoryArgs<
  T extends keyof ReversePixelMapperFactoriesPoolKeyMap | string
> = T extends keyof ReversePixelMapperFactoriesPoolKeyMap
  ? ReversePixelMapperFactoriesPoolKeyMap[T] extends ReversePixelMapperFactory<
      infer A
    >
    ? A
    : number[]
  : number[];

export type ReversePixelMapperFactoriesPool = Pool<
  ReversePixelMapperFactory,
  ReversePixelMapperFactoriesPoolKeyMap
>;
