import type { OutputViewportStrategy } from "./OutputViewportStrategy";
import type { Pool } from "../pool";

export interface OutputViewportStrategiesPoolKeyMap {
  "user-provided": OutputViewportStrategy;
  "best-fit": OutputViewportStrategy;
  "source-image": OutputViewportStrategy;
  [key: string]: OutputViewportStrategy;
}

export type OutputViewportStrategiesPool = Pool<
  OutputViewportStrategy,
  OutputViewportStrategiesPoolKeyMap
>;
