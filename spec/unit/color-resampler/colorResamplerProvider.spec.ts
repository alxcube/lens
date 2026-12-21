import { beforeEach, describe, expect, it } from "vitest";
import {
  BasePool,
  EwaResamplerFactory,
  PointResamplerFactory,
  type ColorResamplerFactoriesPool,
  type ServiceContainer,
} from "../../../src";
import { createServiceContainer } from "../../../src/service-container/createServiceContainer";
import { colorInterpolationProvider } from "../../../src/color-interpolator/colorInterpolationProvider";
import { colorResamplerProvider } from "../../../src/color-resampler/colorResamplerProvider";
import { resampleFilterProvider } from "../../../src/resample-filter/resampleFilterProvider";
import { weightingFunctionProvider } from "../../../src/weighting-function/weightingFunctionProvider";

describe("colorResamplerProvider", () => {
  let container: ServiceContainer;

  beforeEach(() => {
    container = createServiceContainer([
      colorResamplerProvider,
      resampleFilterProvider,
      weightingFunctionProvider,
      colorInterpolationProvider,
    ]);
  });

  it("should register ColorResamplerFactoriesPool with built-in factories", () => {
    const pool = container.resolve("ColorResamplerFactoriesPool");
    expect(pool.get("ewa")).toBeInstanceOf(EwaResamplerFactory);
    expect(pool.get("point")).toBeInstanceOf(PointResamplerFactory);
    expect(container.resolve("ColorResamplerFactoriesPool")).toBe(pool);
  });

  it("should resolve ColorResamplerFactoriesPool before ColorResamplerResolver", () => {
    expect(() =>
      container.resolve("ColorResamplerFactoriesPool")
    ).not.toThrow();
    expect(() => container.resolve("ColorResamplerResolver")).not.toThrow();
  });

  it("should keep services resolvable after backup() and restore()", () => {
    container.backup();
    const pool = container.resolve("ColorResamplerFactoriesPool");
    container.resolve("ColorResamplerResolver");
    container.restore();

    expect(container.resolve("ColorResamplerFactoriesPool")).toBe(pool);
    expect(() => container.resolve("ColorResamplerResolver")).not.toThrow();
  });

  it("should keep services resolvable after restore() when the resolver was resolved first", () => {
    container.backup();
    container.resolve("ColorResamplerResolver");
    container.restore();

    expect(() =>
      container.resolve("ColorResamplerFactoriesPool")
    ).not.toThrow();
    expect(() => container.resolve("ColorResamplerResolver")).not.toThrow();
  });

  it("should not replace a ColorResamplerFactoriesPool registered by the user", () => {
    const pool: ColorResamplerFactoriesPool = new BasePool();
    container.register("ColorResamplerFactoriesPool", pool);
    container.resolve("ColorResamplerResolver");
    expect(container.resolve("ColorResamplerFactoriesPool")).toBe(pool);
  });

  it("should use the ColorInterpolatorFactory registered before the pool is first resolved", () => {
    const interpolatorFactory = container.resolve("ColorInterpolatorFactory");
    const custom = Object.create(interpolatorFactory);
    container.register("ColorInterpolatorFactory", custom);
    const pool = container.resolve("ColorResamplerFactoriesPool");
    expect(
      (pool.get("point") as unknown as { colorInterpolatorFactory: unknown })
        .colorInterpolatorFactory
    ).toBe(custom);
  });
});
