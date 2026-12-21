import { describe, expect, it } from "vitest";
import * as gpuSubpath from "../../../src/gpu";

describe("@alxcube/lens/gpu public API", () => {
  it("exports only registerGpuBackend (internals stay in src/gpu/internal)", () => {
    expect(Object.keys(gpuSubpath)).toEqual(["registerGpuBackend"]);
  });

  it("registerGpuBackend takes no internal options", () => {
    // container only: test limits and run stats go through
    // registerGpuBackendWithOptions() of src/gpu/internal.
    expect(gpuSubpath.registerGpuBackend.length).toBe(0);
  });
});
