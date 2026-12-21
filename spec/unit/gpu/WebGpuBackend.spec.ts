import { describe, expect, it } from "vitest";
import {
  Affine,
  Barrel,
  type GpuDistortionJob,
  ImageDataAdapter,
  InterpolationMethod,
  serviceContainer,
  VirtualPixelMethod,
  Viewport,
} from "../../../src";
import {
  affineSnippet,
  barrelSnippet,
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
    resampler:
      overrides.resampler ??
      serviceContainer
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

const context = { viewport: new Viewport(0, 0, 3, 3), scaling: 1 };

describe("findMapperSnippet() function", () => {
  it("should find the snippet of the exact class only, not of subclasses", () => {
    class CustomAffine extends Affine {}
    class CustomBarrel extends Barrel {}
    expect(findMapperSnippet(affine)).toBe(affineSnippet);
    expect(findMapperSnippet(new CustomAffine([1, 0, 0, 0, 1, 0]))).toBe(
      undefined
    );
    expect(findMapperSnippet(new Barrel([0, 0, 0, 1, 0, 0, 0, 1, 2, 2]))).toBe(
      barrelSnippet
    );
    expect(
      findMapperSnippet(new CustomBarrel([0, 0, 0, 1, 0, 0, 0, 1, 2, 2]))
    ).toBe(undefined);
  });

  it("should give the reverse matrix as Affine coefficients", () => {
    const mapper = new Affine([1, 2, 3, 4, 5, 6]);
    expect(affineSnippet.compile(mapper).coefficients(context)).toEqual([
      1, 2, 3, 4, 5, 6,
    ]);
  });
});

describe("resolveShaderComponents() function", () => {
  it("should return the components of a supported job", () => {
    const components = resolveShaderComponents(createJob());
    expect(components).toMatchObject({
      mapper: {
        key: "affine",
        code: expect.stringContaining("lens_reverse_map"),
      },
      interpolation: bilinearSnippet,
      virtualPixel: edgeSnippet,
    });
  });

  it("should support every built-in interpolation and virtual pixel method", () => {
    const methods = <T>(enumObject: object) =>
      Object.values(enumObject).filter(
        (value) => typeof value === "number"
      ) as T[];
    const keys = new Set<string>();
    for (const interpolationMethod of methods<InterpolationMethod>(
      InterpolationMethod
    )) {
      for (const virtualPixelMethod of methods<VirtualPixelMethod>(
        VirtualPixelMethod
      )) {
        const components = resolveShaderComponents(
          createJob({ interpolationMethod, virtualPixelMethod })
        );
        expect(typeof components).toBe("object");
        if (typeof components === "object") {
          keys.add(
            `${components.interpolation.key}|${components.virtualPixel.key}`
          );
        }
      }
    }
    // One distinct program per combination.
    expect(keys.size).toBe(11 * 13);
  });

  it("should return the fallback reason of an unsupported job", () => {
    expect(
      resolveShaderComponents(
        createJob({
          mapper: {
            reverseMap: (x: number, y: number) => [x, y],
            getValidity: () => 1,
          },
        })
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
        createJob({
          interpolationMethod: 99 as InterpolationMethod,
          resampler: createJob().resampler,
        })
      )
    ).toBe("unsupported-interpolation");
    expect(
      resolveShaderComponents(
        createJob({ virtualPixelMethod: 99 as VirtualPixelMethod })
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
        await new WebGpuBackend().prepare(createJob({ outputScaling: 2 }), gpu)
      ).toEqual({ fallbackReason: "unsupported-option" });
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
