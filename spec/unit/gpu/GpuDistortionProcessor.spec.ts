import { describe, expect, it } from "vitest";
import {
  Affine,
  type DistortionProcessor,
  type GpuFallbackReason,
  ImageDataAdapter,
  InterpolationMethod,
  serviceContainer,
  VirtualPixelMethod,
} from "../../../src";
import {
  type GpuDeviceProvider,
  GpuDistortionProcessor,
  type GpuPipeline,
  pointResamplerProgram,
} from "../../../src/gpu/internal";

describe("GpuDistortionProcessor class", () => {
  describe("process() method", () => {
    it('should run on CPU with "mapper-too-large" when the coefficients exceed the buffer limit', async () => {
      const source = ImageDataAdapter.createBlank(4, 4);
      const target = ImageDataAdapter.createBlank(4, 4);
      const mapper = new Affine([1, 0, 0, 0, 1, 0]);
      const resampler = serviceContainer
        .resolve("ColorResamplerResolver")
        .resolve(source, mapper, { preferredResampler: "point" });
      const device = {
        limits: {
          maxStorageBufferBindingSize: 1024,
          maxBufferSize: 1024,
          maxComputeWorkgroupsPerDimension: 65535,
        },
      } as unknown as GPUDevice;
      const provider: GpuDeviceProvider = {
        isReady: () => true,
        acquire: async () => ({ device, pipeline: {} as GpuPipeline }),
        replace: async () => undefined,
      };
      let viewportSeen: unknown;
      const cpuProcessor: DistortionProcessor = {
        process: async (image) => image,
      };
      const reasons: GpuFallbackReason[] = [];
      const processor = new GpuDistortionProcessor(
        provider,
        {
          key: "test",
          code: "",
          coefficients: ({ viewport }) => {
            viewportSeen = viewport;
            // 1028 bytes as f32.
            return new Array(257).fill(0);
          },
        },
        pointResamplerProgram,
        {
          source,
          mapper,
          resampler,
          interpolationMethod: InterpolationMethod.BILINEAR,
          virtualPixelMethod: VirtualPixelMethod.EDGE,
          matteColor: [0, 0, 0, 0],
          outputScaling: 1,
          backend: "gpu",
        },
        cpuProcessor,
        (reason) => reasons.push(reason)
      );
      expect(await processor.process(target, resampler)).toBe(target);
      expect(reasons).toEqual(["mapper-too-large"]);
      // Coefficients are read when processing, for the output viewport.
      expect(viewportSeen).toEqual(target.getViewport());
    });
  });
});
