import { describe, expect, it } from "vitest";
import {
  Affine,
  Barrel,
  type GpuDistortionJob,
  ImageDataAdapter,
  InterpolationMethod,
  serviceContainer,
  VirtualPixelMethod,
} from "../../../src";
import {
  affineSnippet,
  bilinearSnippet,
  edgeSnippet,
  findMapperSnippet,
  resolveShaderComponents,
  WebGpuBackend,
} from "../../../src/gpu";

const source = ImageDataAdapter.createBlank(4, 4);
const affine = new Affine([1, 0, 0, 0, 1, 0]);

function createJob(
  overrides: Partial<GpuDistortionJob> = {}
): GpuDistortionJob {
  const interpolationMethod =
    overrides.interpolationMethod ?? InterpolationMethod.BILINEAR;
  const mapper = overrides.mapper ?? affine;
  return {
    source,
    mapper,
    resampler: serviceContainer
      .resolve("ColorResamplerResolver")
      .resolve(source, mapper, {
        preferredResampler: "point",
        interpolationMethod,
      }),
    interpolationMethod,
    virtualPixelMethod: VirtualPixelMethod.EDGE,
    matteColor: [0, 0, 0, 0],
    outputScaling: 1,
    ...overrides,
  };
}

describe("findMapperSnippet() function", () => {
  it("should find the Affine snippet for Affine only, not for subclasses", () => {
    class CustomAffine extends Affine {}
    expect(findMapperSnippet(affine)).toBe(affineSnippet);
    expect(findMapperSnippet(new CustomAffine([1, 0, 0, 0, 1, 0]))).toBe(
      undefined
    );
    expect(findMapperSnippet(new Barrel([0, 0, 0, 1, 0, 0, 0, 1, 2, 2]))).toBe(
      undefined
    );
  });

  it("should give the reverse matrix as coefficients", () => {
    const mapper = new Affine([1, 2, 3, 4, 5, 6]);
    expect(affineSnippet.coefficients(mapper)).toEqual([1, 2, 3, 4, 5, 6]);
  });
});

describe("resolveShaderComponents() function", () => {
  it("should return the components of a supported job", () => {
    expect(resolveShaderComponents(createJob())).toEqual({
      mapper: affineSnippet,
      interpolation: bilinearSnippet,
      virtualPixel: edgeSnippet,
    });
  });

  it("should return the fallback reason of an unsupported job", () => {
    expect(
      resolveShaderComponents(
        createJob({ mapper: new Barrel([0, 0, 0, 1, 0, 0, 0, 1, 2, 2]) })
      )
    ).toBe("unsupported-mapper");
    expect(
      resolveShaderComponents(
        createJob({
          resampler: serviceContainer
            .resolve("ColorResamplerResolver")
            .resolve(source, affine, { filter: "Robidoux" }),
        })
      )
    ).toBe("unsupported-resampler");
    expect(
      resolveShaderComponents(
        createJob({ interpolationMethod: InterpolationMethod.MESH })
      )
    ).toBe("unsupported-interpolation");
    expect(
      resolveShaderComponents(
        createJob({ virtualPixelMethod: VirtualPixelMethod.TRANSPARENT })
      )
    ).toBe("unsupported-virtual-pixel-method");
    expect(resolveShaderComponents(createJob({ outputScaling: 2 }))).toBe(
      "unsupported-option"
    );
  });
});

describe("WebGpuBackend class", () => {
  describe("prepare() method", () => {
    it("should resolve with the fallback reason before requesting a device", async () => {
      let requested = false;
      const gpu = {
        requestAdapter: async () => {
          requested = true;
          return null;
        },
      } as unknown as GPU;
      expect(
        await new WebGpuBackend().prepare(
          createJob({ interpolationMethod: InterpolationMethod.MESH }),
          gpu
        )
      ).toEqual({ fallbackReason: "unsupported-interpolation" });
      expect(requested).toBe(false);
    });

    it('should resolve with "webgpu-unavailable" and "no-adapter"', async () => {
      const backend = new WebGpuBackend();
      expect(await backend.prepare(createJob())).toEqual({
        fallbackReason: "webgpu-unavailable",
      });
      expect(
        await backend.prepare(createJob(), {
          requestAdapter: async () => null,
        } as unknown as GPU)
      ).toEqual({ fallbackReason: "no-adapter" });
    });
  });
});
