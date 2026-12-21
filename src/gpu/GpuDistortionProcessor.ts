import type { ColorResampler } from "../color-resampler";
import type {
  DistortionProcessor,
  GpuDistortionJob,
  GpuFallbackReason,
} from "../distortion-processing";
import { AbortException } from "../exception";
import {
  type ImageAdapter,
  isBulkRgbaAccessor,
  VirtualViewportProxy,
} from "../image-adapter";
import { encodeParams, PARAMS_SIZE, WORKGROUP_SIZE } from "./composeShader";
import type { GpuPipeline } from "./pipelineCache";
import type { MapperProgram } from "./snippets";
import { BUFFER_USAGE, MAP_MODE_READ } from "./webgpuConstants";

/**
 * Throws the abort reason if given signal is aborted, as
 * ReversePixelMappingProcessor rejects.
 *
 * @param signal
 */
function throwIfAborted(signal: AbortSignal | undefined): void {
  if (signal && signal.aborted) {
    throw signal.reason instanceof Error
      ? signal.reason
      : new AbortException(String(signal.reason));
  }
}

/**
 * Returns the image as straight RGBA bytes: its own array for bulk RGBA
 * accessors, otherwise read pixel by pixel.
 *
 * @param image
 */
function readRgba(
  image: ImageAdapter<unknown>
): Uint8Array | Uint8ClampedArray {
  if (isBulkRgbaAccessor(image)) {
    return image.readRgba();
  }
  const { width, height } = image;
  const rgba = new Uint8ClampedArray(width * height * 4);
  for (let y = 0, offset = 0; y < height; y++) {
    for (let x = 0; x < width; x++, offset += 4) {
      const color = image.getPixelColor(x, y);
      rgba[offset] = color[0];
      rgba[offset + 1] = color[1];
      rgba[offset + 2] = color[2];
      rgba[offset + 3] = color[3];
    }
  }
  return rgba;
}

/**
 * Writes straight RGBA bytes to the image: in one call for bulk RGBA
 * accessors, otherwise pixel by pixel.
 *
 * @param image
 * @param rgba
 */
function writeRgba(image: ImageAdapter<unknown>, rgba: Uint8Array): void {
  if (isBulkRgbaAccessor(image)) {
    image.writeRgba(rgba);
    return;
  }
  const { width, height } = image;
  for (let y = 0, offset = 0; y < height; y++) {
    for (let x = 0; x < width; x++, offset += 4) {
      image.setPixelColor(x, y, [
        rgba[offset],
        rgba[offset + 1],
        rgba[offset + 2],
        rgba[offset + 3],
      ]);
    }
  }
}

/**
 * Distortion processor that runs the point resampler loop as one WebGPU
 * compute dispatch over the output image: uploads the source, dispatches,
 * reads the result back and writes it to the target adapter. Falls back to
 * the CPU processor (and reports why) when the output can't be processed on
 * the device.
 * @internal
 */
export class GpuDistortionProcessor implements DistortionProcessor {
  /**
   * GpuDistortionProcessor constructor.
   *
   * @param device
   * @param pipeline
   * @param mapperProgram The mapper's program, giving its coefficients.
   * @param job
   * @param cpuProcessor Processor to run on CPU instead.
   * @param reportFallback Called with the reason when running on CPU.
   */
  constructor(
    private readonly device: GPUDevice,
    private readonly pipeline: GpuPipeline,
    private readonly mapperProgram: MapperProgram,
    private readonly job: GpuDistortionJob,
    private readonly cpuProcessor: DistortionProcessor,
    private readonly reportFallback: (reason: GpuFallbackReason) => void
  ) {}

  /**
   * @inheritDoc
   */
  async process<ResourceType>(
    targetImage: ImageAdapter<ResourceType>,
    resampler: ColorResampler
  ): Promise<ImageAdapter<ResourceType>> {
    const { abortSignal } = this.job;
    throwIfAborted(abortSignal);
    const viewport = targetImage.getViewport();
    const scaling = resampler.getScaling();
    // Read now: best fit and the output viewport have changed the mapper.
    const coefficients = new Float32Array(
      this.mapperProgram.coefficients({ viewport, scaling })
    );
    const fallbackReason = this.checkLimits(targetImage, coefficients);
    if (fallbackReason) {
      this.reportFallback(fallbackReason);
      return this.cpuProcessor.process(targetImage, resampler);
    }

    const target =
      targetImage instanceof VirtualViewportProxy
        ? (targetImage.getAdapter() as ImageAdapter<ResourceType>)
        : targetImage;
    const source = this.job.source;
    const sourceViewport = source.getViewport();
    const params = encodeParams({
      // Quantum units, as the shader computes (8-bit images only).
      matte: this.job.matteColor,
      background: source.getBackgroundColor(),
      outOrigin: [viewport.x1, viewport.y1],
      srcOffset: [sourceViewport.x1, sourceViewport.y1],
      outSize: [target.width, target.height],
      srcSize: [source.width, source.height],
      scaling,
      // Random virtual pixels: a new sequence per run, as on CPU.
      seed: Math.floor(Math.random() * 0x100000000),
    });
    await this.run(
      params,
      coefficients,
      readRgba(source),
      target.width,
      target.height,
      (result) => {
        throwIfAborted(abortSignal);
        writeRgba(target, result);
      }
    );
    targetImage.commit();
    return targetImage;
  }

  /**
   * Returns the reason to run on CPU, if the output can't run on the device.
   *
   * @param targetImage
   * @param coefficients
   */
  private checkLimits(
    targetImage: ImageAdapter<unknown>,
    coefficients: Float32Array
  ): GpuFallbackReason | undefined {
    const viewport = targetImage.getViewport();
    // The CPU loop writes pixel (x, y) at floor(x - x1): with a fractional
    // origin the pixels shift, which the GPU doesn't reproduce.
    if (!Number.isInteger(viewport.x1) || !Number.isInteger(viewport.y1)) {
      return "unsupported-option";
    }
    const { limits } = this.device;
    const maxBytes = Math.min(
      limits.maxStorageBufferBindingSize,
      limits.maxBufferSize
    );
    const { source } = this.job;
    if (
      source.width * source.height * 4 > maxBytes ||
      targetImage.width * targetImage.height * 4 > maxBytes ||
      Math.ceil(targetImage.width / WORKGROUP_SIZE) >
        limits.maxComputeWorkgroupsPerDimension ||
      Math.ceil(targetImage.height / WORKGROUP_SIZE) >
        limits.maxComputeWorkgroupsPerDimension
    ) {
      return "image-too-large";
    }
    if (coefficients.byteLength > maxBytes) {
      return "mapper-too-large";
    }
    return undefined;
  }

  /**
   * Uploads the source, dispatches the shader and reads the result back.
   *
   * @param params Encoded LensParams.
   * @param coefficients Mapper coefficients.
   * @param sourceRgba
   * @param width Output width.
   * @param height Output height.
   * @param consume Receives the result, valid only during the call (it is
   *   the mapped read-back buffer, saving a copy).
   */
  private async run(
    params: ArrayBuffer,
    coefficients: Float32Array,
    sourceRgba: Uint8Array | Uint8ClampedArray,
    width: number,
    height: number,
    consume: (rgba: Uint8Array) => void
  ): Promise<void> {
    const { device } = this;
    const { pipeline, layout } = this.pipeline;
    const outputSize = width * height * 4;

    const paramsBuffer = device.createBuffer({
      size: PARAMS_SIZE,
      usage: BUFFER_USAGE.UNIFORM | BUFFER_USAGE.COPY_DST,
    });
    const sourceBuffer = device.createBuffer({
      size: sourceRgba.byteLength,
      usage: BUFFER_USAGE.STORAGE | BUFFER_USAGE.COPY_DST,
    });
    const coefficientsBuffer = device.createBuffer({
      size: Math.max(4, coefficients.byteLength),
      usage: BUFFER_USAGE.STORAGE | BUFFER_USAGE.COPY_DST,
    });
    const outputBuffer = device.createBuffer({
      size: outputSize,
      usage: BUFFER_USAGE.STORAGE | BUFFER_USAGE.COPY_SRC,
    });
    const readBuffer = device.createBuffer({
      size: outputSize,
      usage: BUFFER_USAGE.MAP_READ | BUFFER_USAGE.COPY_DST,
    });

    try {
      device.pushErrorScope("validation");
      device.queue.writeBuffer(paramsBuffer, 0, params);
      device.queue.writeBuffer(sourceBuffer, 0, sourceRgba);
      if (coefficients.length) {
        device.queue.writeBuffer(coefficientsBuffer, 0, coefficients);
      }

      const bindGroup = device.createBindGroup({
        layout,
        entries: [
          { binding: 0, resource: { buffer: paramsBuffer } },
          { binding: 1, resource: { buffer: sourceBuffer } },
          { binding: 2, resource: { buffer: coefficientsBuffer } },
          { binding: 3, resource: { buffer: outputBuffer } },
        ],
      });
      const encoder = device.createCommandEncoder();
      const pass = encoder.beginComputePass();
      pass.setPipeline(pipeline);
      pass.setBindGroup(0, bindGroup);
      pass.dispatchWorkgroups(
        Math.ceil(width / WORKGROUP_SIZE),
        Math.ceil(height / WORKGROUP_SIZE)
      );
      pass.end();
      encoder.copyBufferToBuffer(outputBuffer, 0, readBuffer, 0, outputSize);
      device.queue.submit([encoder.finish()]);
      const error = await device.popErrorScope();
      if (error) {
        throw new Error(`WebGPU validation error: ${error.message}`);
      }

      await readBuffer.mapAsync(MAP_MODE_READ);
      try {
        consume(new Uint8Array(readBuffer.getMappedRange()));
      } finally {
        readBuffer.unmap();
      }
    } finally {
      paramsBuffer.destroy();
      sourceBuffer.destroy();
      coefficientsBuffer.destroy();
      outputBuffer.destroy();
      readBuffer.destroy();
    }
  }
}
