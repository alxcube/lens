import { describe, expect, it } from "vitest";
import { serviceContainer, WeightingFunctionName } from "../../../src";

describe("weightingFunctionProvider", () => {
  const pool = serviceContainer.resolve("WeightingFunctionFactoriesPool");

  it.each(Object.values(WeightingFunctionName))(
    "should register %s factory",
    (name) => {
      expect(pool.has(name)).toBe(true);
    }
  );
});
