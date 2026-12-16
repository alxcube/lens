import { serviceContainer } from "../../src";
import { RgbaImageAdapterFactory } from "./RgbaImageAdapter";

/**
 * Service container for compare runs: a child of the global container with
 * the RgbaImage adapter factory registered.
 *
 * Note: like spec/testServiceContainer.ts, this adds to the pool instance owned
 * by the parent container (factories registered in the parent resolve their
 * dependencies from the parent). It's harmless here, because compare runs in
 * its own vitest process.
 */
export const compareServiceContainer = serviceContainer.createChild();

/**
 * Pool key of RgbaImage adapter factory.
 */
export const RGBA_IMAGE_ADAPTER_FACTORY = "compare-rgba-image";

compareServiceContainer
  .resolve("ImageAdapterFactoriesPool")
  .add(RGBA_IMAGE_ADAPTER_FACTORY, new RgbaImageAdapterFactory());
