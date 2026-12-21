import { describe, expect, it } from "vitest";
import {
  Affine,
  Barrel,
  type EwaResampler,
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
  EWA_DATA,
  findMapperSnippet,
  pointResamplerProgram,
  resolveShaderComponents,
  WebGpuBackend,
} from "../../../src/gpu/internal";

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
    backend: "gpu",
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

  it("should give the EWA resampler a program per virtual pixel method, with its own weight lookup table", () => {
    const resampler = serviceContainer
      .resolve("ColorResamplerResolver")
      .resolve(source, affine, { filter: "Lanczos" });
    const components = resolveShaderComponents(
      createJob({ resampler, virtualPixelMethod: VirtualPixelMethod.TILE })
    );
    expect(typeof components).toBe("object");
    if (typeof components !== "object") {
      return;
    }
    expect(components.resampler.key).toBe(`ewa-${VirtualPixelMethod.TILE}`);
    expect(components.resampler.code).toContain("fn lens_resample(");
    const data = components.resampler.data(context);
    const lut = (resampler as EwaResampler).getWeightLookupTable();
    expect(data[EWA_DATA.lutSize]).toBe(lut.length);
    expect(data.slice(EWA_DATA.lut)).toEqual(lut);
    expect(data[EWA_DATA.areaLimit]).toBe(4 * 16);
    expect(data.slice(EWA_DATA.viewport, EWA_DATA.viewport + 4)).toEqual([
      0, 0, 3, 3,
    ]);
    // Affine: constant partial derivatives, the ellipse is set up on CPU.
    expect(data[EWA_DATA.constantEllipse]).toBe(1);
  });

  it("should give the point resampler program to the point resampler", () => {
    const components = resolveShaderComponents(createJob());
    expect(typeof components === "object" && components.resampler).toBe(
      pointResamplerProgram
    );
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
          resampler: {
            getResampledColor: () => [0, 0, 0, 0],
            getScaling: () => 1,
            setScaling() {
              return this;
            },
          },
        })
      )
    ).toBe("unsupported-resampler");
    const ewa = createJob({
      resampler: serviceContainer
        .resolve("ColorResamplerResolver")
        .resolve(source, affine, { filter: "Robidoux" }),
    }).resampler;
    class CustomEwaResampler extends (ewa.constructor as new (
      ...args: unknown[]
    ) => object) {}
    expect(
      resolveShaderComponents(
        createJob({
          resampler: Object.setPrototypeOf(
            ewa,
            CustomEwaResampler.prototype
          ) as typeof ewa,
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
  });

  it("should support output scaling", () => {
    expect(
      typeof resolveShaderComponents(createJob({ outputScaling: 2 }))
    ).toBe("object");
  });
});

describe("WebGpuBackend class", () => {
  describe("prepare() method", () => {
    it("should resolve with the fallback reason without requesting a device", async () => {
      let requested = false;
      const gpu = {
        requestAdapter: async () => {
          requested = true;
          return null;
        },
      } as unknown as GPU;
      expect(
        await new WebGpuBackend().prepare(
          createJob({
            mapper: {
              reverseMap: (x: number, y: number) => [x, y],
              getValidity: () => 1,
            },
          }),
          gpu
        )
      ).toEqual({ fallbackReason: "unsupported-mapper" });
      expect(requested).toBe(false);
    });

    it("should request the device only when processing, and report its absence then", async () => {
      let requested = false;
      const gpu = {
        requestAdapter: async () => {
          requested = true;
          return null;
        },
      } as unknown as GPU;
      const prepared = await new WebGpuBackend().prepare(createJob(), gpu);
      expect(requested).toBe(false);
      if ("fallbackReason" in prepared) {
        throw new Error("unexpected fallback");
      }
      const target = ImageDataAdapter.createBlank(4, 4);
      const job = createJob();
      await prepared.processorFactory.create().process(target, job.resampler);
      expect(requested).toBe(true);
      expect(prepared.getFallbackReason()).toBe("no-adapter");
    });
  });
});
