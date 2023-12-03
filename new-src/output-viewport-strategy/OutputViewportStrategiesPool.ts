import type { OutputViewportStrategy } from "./OutputViewportStrategy";
import type { Pool } from "../pool";

/**
 * Output viewport resolution strategies pool key map.
 */
export interface OutputViewportStrategiesPoolKeyMap {
  "user-provided": OutputViewportStrategy;
  "best-fit": OutputViewportStrategy;
  "source-image": OutputViewportStrategy;
  [key: string]: OutputViewportStrategy;
}

/**
 * Output viewport resolution strategies pool.
 */
export type OutputViewportStrategiesPool = Pool<
  OutputViewportStrategy,
  OutputViewportStrategiesPoolKeyMap
>;
