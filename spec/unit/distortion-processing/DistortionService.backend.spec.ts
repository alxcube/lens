import { describe, expect, it } from "vitest";
import {
  BaseDistortionProcessorFactory,
  DistortionService,
  type GpuBackend,
  type GpuDistortionJob,
  ImageDataAdapter,
  InterpolationMethod,
  InvalidArgument,
  ReversePixelMappingProcessor,
  serviceContainer,
  VirtualPixelMethod,
} from "../../../src";

/**
 * Creates DistortionService with the global container's services and given
 * GPU backend.
 *
 * @param gpuBackend
 */
function createService(gpuBackend?: GpuBackend): DistortionService {
  const c = serviceContainer;
  return new DistortionService(
    c.resolve("ReversePixelMapperResolver"),
    c.resolve("ColorResamplerResolver"),
    c.resolve("DistortionController"),
    c.resolve("ImageAdapterResolver"),
    c.resolve("ColorStringParser"),
    c.resolve("VirtualPixelDecoratorApplicator"),
    () => gpuBackend
  );
}

function createImage(): ImageDataAdapter {
  const image = ImageDataAdapter.createBlank(8, 6);
  const data = image.readRgba();
  for (let i = 0; i < data.length; i++) {
    data[i] = (i * 37) % 256;
  }
  return image;
}

const options = {
  preferredResampler: "point",
  virtualPixelMethod: VirtualPixelMethod.EDGE,
} as const;

describe("DistortionService backend option", () => {
  it('should run on CPU and report backend "cpu" by default', async () => {
    const result = await createService().distort(createImage(), "SRT", [30]);
    expect(result.backend).toBe("cpu");
    expect(result.fallbackReason).toBeUndefined();
  });

  it('should pass "auto" to the GPU backend, which decides', async () => {
    let job: GpuDistortionJob | undefined;
    const backend: GpuBackend = {
      prepare: async (j) => {
        job = j;
        return { fallbackReason: "below-auto-threshold" };
      },
    };
    const result = await createService(backend).distort(
      createImage(),
      "SRT",
      [30],
      { backend: "auto" }
    );
    expect(job?.backend).toBe("auto");
    expect(result.backend).toBe("cpu");
    expect(result.fallbackReason).toBe("below-auto-threshold");
  });

  it('should fall back to CPU with "gpu-not-registered" for "auto" without a GPU backend', async () => {
    const result = await createService().distort(createImage(), "SRT", [30], {
      backend: "auto",
    });
    expect(result.backend).toBe("cpu");
    expect(result.fallbackReason).toBe("gpu-not-registered");
  });

  it("should throw InvalidArgument for an unknown backend", async () => {
    await expect(
      createService().distort(createImage(), "SRT", [30], {
        backend: "webgl" as "gpu",
      })
    ).rejects.toThrow(InvalidArgument);
  });

  it('should fall back to CPU with "gpu-not-registered" without a GPU backend, with the same output', async () => {
    const service = createService();
    const cpu = await service.distort(createImage(), "SRT", [30], options);
    const gpu = await service.distort(createImage(), "SRT", [30], {
      ...options,
      backend: "gpu",
    });
    expect(gpu.backend).toBe("cpu");
    expect(gpu.fallbackReason).toBe("gpu-not-registered");
    expect(gpu.image.getResource()).toEqual(cpu.image.getResource());
  });

  it("should report the GPU backend's fallback reason and run on CPU", async () => {
    const backend: GpuBackend = {
      prepare: async () => ({ fallbackReason: "unsupported-mapper" }),
    };
    const cpu = await createService().distort(
      createImage(),
      "SRT",
      [30],
      options
    );
    const result = await createService(backend).distort(
      createImage(),
      "SRT",
      [30],
      { ...options, backend: "gpu" }
    );
    expect(result.backend).toBe("cpu");
    expect(result.fallbackReason).toBe("unsupported-mapper");
    expect(result.image.getResource()).toEqual(cpu.image.getResource());
  });

  it("should pass the resolved job and gpu option to the GPU backend and use its processor", async () => {
    let job: GpuDistortionJob | undefined;
    let gpuOption: unknown;
    let created = 0;
    const backend: GpuBackend = {
      prepare: async (j, g) => {
        job = j;
        gpuOption = g;
        return {
          processorFactory: new BaseDistortionProcessorFactory((timeout) => {
            created++;
            return new ReversePixelMappingProcessor(timeout);
          }),
          getFallbackReason: () => undefined,
        };
      },
    };
    const fakeGpu = {} as GPU;
    const image = createImage();
    const result = await createService(backend).distort(image, "SRT", [30], {
      ...options,
      backend: "gpu",
      gpu: fakeGpu,
      matteColor: "#ff0000",
    });
    expect(result.backend).toBe("gpu");
    expect(result.fallbackReason).toBeUndefined();
    expect(created).toBe(1);
    expect(gpuOption).toBe(fakeGpu);
    expect(job).toMatchObject({
      source: image,
      mapper: result.distortion,
      interpolationMethod: InterpolationMethod.BILINEAR,
      virtualPixelMethod: VirtualPixelMethod.EDGE,
      matteColor: [255, 0, 0, 255],
      outputScaling: 1,
      backend: "gpu",
    });
  });

  it("should report a fallback decided by the GPU processor", async () => {
    const backend: GpuBackend = {
      prepare: async () => ({
        processorFactory: new BaseDistortionProcessorFactory(),
        getFallbackReason: () => "image-too-large",
      }),
    };
    const result = await createService(backend).distort(
      createImage(),
      "SRT",
      [30],
      { ...options, backend: "gpu" }
    );
    expect(result.backend).toBe("cpu");
    expect(result.fallbackReason).toBe("image-too-large");
  });
});
