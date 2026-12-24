import { describe, expect, it } from "vitest";
import {
  distort,
  type DistortionResult,
  type DistortionServiceOptions,
  GridMapper,
  ImageDataAdapter,
  type ImageDataLike,
  InterpolationMethod,
  serviceContainer,
  VirtualPixelMethod,
} from "../../src";
import {
  composeShader,
  edgeSnippet,
  gridSnippet,
  nearestSnippet,
  prepareGpu,
  registerGpuBackend,
} from "../../src/gpu/internal";
import {
  compareImages,
  createGpuTestImage,
  GPU_TEST_MATTE,
} from "./gpuCpuComparison";
import { compareComposited } from "./gpuEwaComparison";
import { wrapGpu } from "./gpuDeviceProxy";
import { runWithLimits } from "./gpuTiling";
import {
  EwaFunctionMapper,
  FunctionMapper,
  gridFromMapping,
  gridWithValidity,
  lambertLike,
  type MappingFunction,
  random,
  shifted,
  warp64,
} from "./gridMappings";

/**
 * Test entry point: lens_reverse_map(), lens_validity(p, 1) and
 * lens_partial_derivatives() at the points in lens_resampler (x, y pairs),
 * 7 f32 per point written to lens_dst as bits.
 */
const EVALUATE_ENTRY = /* wgsl */ `
fn lens_resample(p: vec2f, uv: vec2f) -> vec4f {
  return vec4f(0.0);
}

fn lens_resample_footprint(p: vec2f, uv: vec2f) -> vec4f {
  return vec4f(0.0);
}

@compute @workgroup_size(64)
fn lens_test_grid(@builtin(global_invocation_id) id: vec3u) {
  let count = arrayLength(&lens_resampler) / 2u;
  if (id.x >= count) {
    return;
  }
  let p = vec2f(lens_resampler[id.x * 2u], lens_resampler[id.x * 2u + 1u]);
  let uv = lens_reverse_map(p);
  let d = lens_partial_derivatives(p);
  let values = array<f32, 7>(uv.x, uv.y, lens_validity(p, 1.0), d.x, d.y,
    d.z, d.w);
  for (var k = 0u; k < 7u; k++) {
    lens_dst[id.x * 7u + k] = bitcast<u32>(values[k]);
  }
}
`;

/**
 * Evaluates the grid program of `mapper` on the GPU at given points (x, y
 * pairs, rounded to f32 as the shader receives them): u, v, validity
 * (scaling 1) and the 4 partial derivatives per point.
 *
 * @param device
 * @param mapper
 * @param points
 */
export async function evaluateGridOnGpu(
  device: GPUDevice,
  mapper: GridMapper,
  points: number[]
): Promise<Float32Array> {
  const program = gridSnippet.compile(mapper);
  const code = composeShader({
    mapper: program,
    virtualPixel: edgeSnippet,
    interpolation: nearestSnippet,
    resampler: { key: "test", code: EVALUATE_ENTRY },
  });
  const pipeline = await device.createComputePipelineAsync({
    layout: "auto",
    compute: {
      module: device.createShaderModule({ code }),
      entryPoint: "lens_test_grid",
    },
  });
  const count = points.length / 2;
  const create = (data: Float32Array | null, size: number, usage: number) => {
    const buffer = device.createBuffer({ size, usage });
    if (data) {
      device.queue.writeBuffer(buffer, 0, data);
    }
    return buffer;
  };
  const coefficients = new Float32Array(
    program.coefficients({
      viewport: undefined as never,
      scaling: 1,
    })
  );
  const coeffs = create(coefficients, coefficients.byteLength, 0x80 | 0x08);
  const input = create(new Float32Array(points), points.length * 4, 0x88);
  const output = create(null, count * 28, 0x80 | 0x04);
  const read = create(null, count * 28, 0x01 | 0x08);
  const bindGroup = device.createBindGroup({
    layout: pipeline.getBindGroupLayout(0),
    entries: [
      { binding: 2, resource: { buffer: coeffs } },
      { binding: 3, resource: { buffer: output } },
      { binding: 4, resource: { buffer: input } },
    ],
  });
  const encoder = device.createCommandEncoder();
  const pass = encoder.beginComputePass();
  pass.setPipeline(pipeline);
  pass.setBindGroup(0, bindGroup);
  pass.dispatchWorkgroups(Math.ceil(count / 64));
  pass.end();
  encoder.copyBufferToBuffer(output, 0, read, 0, count * 28);
  device.queue.submit([encoder.finish()]);
  await read.mapAsync(0x0001);
  const result = new Float32Array(read.getMappedRange().slice(0));
  read.unmap();
  [coeffs, input, output, read].forEach((buffer) => buffer.destroy());
  return result;
}

/**
 * Largest differences of the GPU evaluation from the CPU GridMapper: place
 * (px), validity, derivatives (relative to the largest Jacobian entry), at
 * the valid points.
 *
 * @param mapper
 * @param points
 * @param gpu evaluateGridOnGpu() of the points.
 */
function compareWithCpu(
  mapper: GridMapper,
  points: number[],
  gpu: Float32Array
): { place: number; validity: number; derivatives: number } {
  let place = 0,
    validity = 0,
    derivatives = 0;
  for (let k = 0; k < points.length / 2; k++) {
    const x = Math.fround(points[2 * k]),
      y = Math.fround(points[2 * k + 1]),
      g = 7 * k,
      w = mapper.getValidity(x, y, 1);
    validity = Math.max(validity, Math.abs(gpu[g + 2] - w));
    if (w <= 0) {
      continue;
    }
    const [u, v] = mapper.reverseMap(x, y);
    place = Math.max(place, Math.hypot(gpu[g] - u, gpu[g + 1] - v));
    const d = mapper.getPartialDerivatives(x, y),
      norm = Math.max(...d.map(Math.abs));
    for (let c = 0; c < 4; c++) {
      derivatives = Math.max(
        derivatives,
        Math.abs(gpu[g + 3 + c] - d[c]) / norm
      );
    }
  }
  return { place, validity, derivatives };
}

/**
 * Random points over a viewport, plus every cell border crossing of a
 * row and a column through it (pixel centres can land exactly on borders).
 *
 * @param mapper
 * @param x
 * @param y
 * @param width
 * @param height
 * @param count
 */
function testPoints(
  mapper: GridMapper,
  x: number,
  y: number,
  width: number,
  height: number,
  count = 2000
): number[] {
  const next = random(7);
  const points: number[] = [];
  for (let k = 0; k < count; k++) {
    points.push(x + next() * width, y + next() * height);
  }
  const [x0, y0] = mapper.origin;
  const [sx, sy] = mapper.step;
  for (let i = 0; i < mapper.columns; i++) {
    for (let j = 0; j < mapper.rows; j++) {
      // Node, and the middles of the cell edges from it.
      const nx = x0 + i * sx,
        ny = y0 + j * sy;
      points.push(nx, ny, nx + sx / 2, ny, nx, ny + sy / 2);
    }
  }
  return points;
}

/**
 * Map-like test mapping at large coordinates: lambertLike moved to output
 * (12000, 9000) and source (10000, 10000).
 */
const FAR_MAPPING: MappingFunction = (x, y) => {
  const [u, v] = lambertLike(x - 12000, y - 9000);
  return [u + 10000, v + 10000];
};

/**
 * Renders `mapper` from a source of `size` × size·3/4.
 *
 * @param mapper
 * @param backend
 * @param gpu
 * @param options
 * @param size
 */
function render(
  mapper: GridMapper,
  backend: "cpu" | "gpu" | "auto",
  gpu: GPU,
  options: DistortionServiceOptions,
  size = 512
): Promise<DistortionResult<ImageDataLike>> {
  return distort(
    new ImageDataAdapter(createGpuTestImage(size, (size * 3) / 4)),
    mapper,
    {
      virtualPixelMethod: VirtualPixelMethod.EDGE,
      interpolationMethod: InterpolationMethod.BILINEAR,
      matteColor: GPU_TEST_MATTE,
      ...options,
      backend,
      gpu,
    }
  );
}

/**
 * Pastes images of equal height side by side.
 *
 * @param images
 */
function pasteRow(images: ImageDataLike[]): ImageDataLike {
  const height = images[0].height;
  const width = images.reduce((sum, image) => sum + image.width, 0);
  const data = new Uint8ClampedArray(width * height * 4);
  let x0 = 0;
  for (const image of images) {
    for (let y = 0; y < height; y++) {
      data.set(
        image.data.subarray(y * image.width * 4, (y + 1) * image.width * 4),
        (y * width + x0) * 4
      );
    }
    x0 += image.width;
  }
  return { width, height, data };
}

/**
 * Columns [x1, x2) of an image.
 *
 * @param image
 * @param x1
 * @param x2
 */
function columns(image: ImageDataLike, x1: number, x2: number): ImageDataLike {
  const width = x2 - x1;
  const data = new Uint8ClampedArray(width * image.height * 4);
  for (let y = 0; y < image.height; y++) {
    data.set(
      image.data.subarray(
        (y * image.width + x1) * 4,
        (y * image.width + x2) * 4
      ),
      y * width * 4
    );
  }
  return { width, height: image.height, data };
}

/**
 * Defines the GridMapper GPU specs: the program against the CPU mapper
 * (places, validity, derivatives, cell borders, coordinates of 10⁴), its
 * accuracy against the exact mapping, one pipeline per interpolation for
 * any number of tables, seamless adjacent tiles, the buffer limit fallback,
 * and prepareGpu(). Skipped when there is no GPU.
 *
 * @param environment Name for the describe block.
 * @param gpu GPU object, or the reason there is none.
 */
export function describeGpuGrid(
  environment: string,
  gpu: { gpu: GPU; adapter: string } | { skipReason: string }
): void {
  describe.skipIf("skipReason" in gpu)(
    `GridMapper on GPU (${environment})`,
    () => {
      registerGpuBackend();
      const gpuObject = "gpu" in gpu ? gpu.gpu : (undefined as unknown as GPU);
      const device = async () =>
        (await (await gpuObject.requestAdapter())!.requestDevice()) as GPUDevice;

      describe("program", () => {
        const tables: [string, () => GridMapper, number[]][] = [
          [
            "bicubic, fromMapper",
            gridFromMapping(warp64, { x: 0, y: 0, width: 64, height: 48 }),
            [0, 0, 64, 48],
          ],
          [
            "bilinear, fromMapper",
            gridFromMapping(
              warp64,
              { x: 0, y: 0, width: 64, height: 48 },
              { interpolation: "bilinear" }
            ),
            [0, 0, 64, 48],
          ],
          [
            "bicubic, node validity, nodes without a place",
            gridWithValidity(
              warp64,
              [-8, -8],
              8,
              11,
              9,
              "bicubic",
              (x, y) => 21 - Math.hypot(x - 30.3, y - 22.6),
              (x, y) => !(x >= 48 && y >= 32)
            ),
            [-12, -12, 88, 72],
          ],
          [
            "bilinear, node validity, step 6 × 5",
            () => {
              const columns = 13,
                rows = 14,
                places: number[] = [],
                validity: number[] = [];
              for (let j = 0; j < rows; j++) {
                for (let i = 0; i < columns; i++) {
                  const x = -3 + i * 6,
                    y = -2 + j * 5;
                  places.push(...warp64(x, y));
                  validity.push(30 - x + y / 3);
                }
              }
              return new GridMapper({
                origin: [-3, -2],
                step: [6, 5],
                columns,
                rows,
                places,
                validity,
                interpolation: "bilinear",
              });
            },
            [-5, -5, 80, 65],
          ],
          [
            "bicubic, output (12000, 9000), source (10000, 10000)",
            gridFromMapping(FAR_MAPPING, {
              x: 12000,
              y: 9000,
              width: 384,
              height: 288,
            }),
            [12000, 9000, 384, 288],
          ],
        ];
        for (const [name, create, [x, y, width, height]] of tables) {
          it(`should match the CPU mapper: ${name}`, async () => {
            const mapper = create();
            const points = testPoints(mapper, x, y, width, height);
            const result = compareWithCpu(
              mapper,
              points,
              await evaluateGridOnGpu(await device(), mapper, points)
            );
            // Places: f32 rounding of the result (ulp 0.001 at 10⁴).
            // Validity: band values, f32 interpolation of node values.
            // Derivatives: relative to the Jacobian (bilinear ones jump at
            // cell borders, where both backends pick the same cell: the
            // cell coordinates are exact at these points).
            expect(result.place).toBeLessThan(2e-3);
            expect(result.validity).toBeLessThan(1e-4);
            expect(result.derivatives).toBeLessThan(1e-4);
          });
        }

        it("should be within 0.05 px of the exact mapping at coordinates of 10⁴", async () => {
          const viewport = { x: 12000, y: 9000, width: 384, height: 288 };
          const mapper = GridMapper.fromMapper(
            new EwaFunctionMapper(FAR_MAPPING),
            viewport,
            { maxError: 0.01 }
          );
          const points = testPoints(mapper, 12000, 9000, 384, 288, 5000);
          const gpuValues = await evaluateGridOnGpu(
            await device(),
            mapper,
            points
          );
          let gpuError = 0,
            cpuError = 0;
          for (let k = 0; k < points.length / 2; k++) {
            const px = points[2 * k],
              py = points[2 * k + 1];
            if (
              px < viewport.x ||
              py < viewport.y ||
              px > viewport.x + viewport.width ||
              py > viewport.y + viewport.height
            ) {
              continue;
            }
            const x = Math.fround(px),
              y = Math.fround(py),
              [u, v] = FAR_MAPPING(x, y),
              [cu, cv] = mapper.reverseMap(x, y);
            gpuError = Math.max(
              gpuError,
              Math.hypot(gpuValues[7 * k] - u, gpuValues[7 * k + 1] - v)
            );
            cpuError = Math.max(cpuError, Math.hypot(cu - u, cv - v));
          }
          console.info(
            `GridMapper accuracy (${environment}): step ${mapper.step[0]}, CPU table ${cpuError.toFixed(5)} px, GPU ${gpuError.toFixed(5)} px from the exact mapping`
          );
          expect(gpuError).toBeLessThan(0.05);
          // f32 adds little: the result's rounding (ulp 0.001 at 10⁴).
          expect(gpuError - cpuError).toBeLessThan(2e-3);
        });
      });

      it("should compile one pipeline per interpolation and resampler for any number of tables", async () => {
        let modules = 0;
        const counting = wrapGpu(gpuObject, () => ({
          onCreateShaderModule: () => {
            modules++;
          },
        }));
        const run = (k: number, options: DistortionServiceOptions) => {
          const x = 37 * k,
            y = 23 * k;
          const mapper = GridMapper.fromMapper(
            new EwaFunctionMapper(shifted(lambertLike, x, y)),
            { x, y, width: 64, height: 64 },
            { interpolation: k % 2 ? "bilinear" : "bicubic" }
          );
          return render(mapper, "gpu", counting, {
            ...options,
            viewport: { x, y, width: 64, height: 64 },
          });
        };
        const kinds: DistortionServiceOptions[] = [
          { preferredResampler: "point" },
          { preferredResampler: "ewa", filter: "RobidouxSharp" },
        ];
        // Two of each kind: bicubic and bilinear.
        for (const options of kinds) {
          for (let k = 0; k < 2; k++) {
            expect((await run(k, options)).backend).toBe("gpu");
          }
        }
        const compiled = modules;
        expect(compiled).toBe(4);
        for (let k = 2; k < 42; k++) {
          const result = await run(k, kinds[k % 2]);
          expect(result.backend).toBe("gpu");
        }
        expect(modules).toBe(compiled);
      });

      describe("adjacent tiles", () => {
        const step = 16;
        const tile = (x: number) =>
          GridMapper.fromMapper(
            new EwaFunctionMapper(lambertLike),
            { x, y: 0, width: 64, height: 64 },
            { step }
          );
        const whole = () =>
          GridMapper.fromMapper(
            new EwaFunctionMapper(lambertLike),
            { x: 0, y: 0, width: 128, height: 64 },
            { step }
          );
        for (const [name, options] of [
          ["point, Bilinear", { preferredResampler: "point" }],
          ["EWA RobidouxSharp", { preferredResampler: "ewa" }],
        ] as [string, DistortionServiceOptions][]) {
          it(`should have no seam: ${name}`, async () => {
            const tiles = async (backend: "cpu" | "gpu") =>
              pasteRow(
                await Promise.all(
                  [0, 64].map(async (x) => {
                    const result = await render(tile(x), backend, gpuObject, {
                      ...options,
                      viewport: { x, y: 0, width: 64, height: 64 },
                    });
                    expect(result.backend).toBe(backend);
                    return result.image.getResource();
                  })
                )
              );
            const big = async (backend: "cpu" | "gpu") =>
              (
                await render(whole(), backend, gpuObject, {
                  ...options,
                  viewport: { x: 0, y: 0, width: 128, height: 64 },
                })
              ).image.getResource();
            const gpuTiles = await tiles("gpu");
            const cpuTiles = await tiles("cpu");
            const cpuBig = await big("cpu");
            const gpuBig = await big("gpu");
            // Same lattice and step: identical tables on the common edge, so
            // the CPU tiles equal the single render exactly.
            expect(compareImages(cpuTiles, cpuBig).maxChannelDiff).toBe(0);
            expect(
              compareComposited(gpuTiles, cpuTiles).maxDiff
            ).toBeLessThanOrEqual(1);
            // The edge columns of the tiles against the single render.
            for (const image of [gpuTiles, gpuBig]) {
              expect(
                compareComposited(
                  columns(image, 62, 66),
                  columns(cpuBig, 62, 66)
                ).maxDiff
              ).toBeLessThanOrEqual(1);
            }
            expect(
              compareComposited(
                columns(gpuTiles, 62, 66),
                columns(gpuBig, 62, 66)
              ).maxDiff
            ).toBeLessThanOrEqual(1);
          });
        }
      });

      it("should run on CPU when the table exceeds the buffer limit", async () => {
        const testCase = {
          name: "GridMapper step 1",
          distortion: gridFromMapping(
            warp64,
            { x: 0, y: 0, width: 64, height: 48 },
            { step: 1 }
          ),
        };
        // 67 × 51 nodes: 137 KB of coefficients; the 12 KB source fits.
        const { result } = await runWithLimits(testCase, gpuObject, {
          maxBufferBytes: 65536,
        });
        expect(result.backend).toBe("cpu");
        expect(result.fallbackReason).toBe("mapper-too-large");
        const { result: unlimited } = await runWithLimits(testCase, gpuObject);
        expect(unlimited.backend).toBe("gpu");
      });

      describe("prepareGpu()", () => {
        const autoJob = (gpu: GPU, mapper?: GridMapper) =>
          render(
            mapper ??
              GridMapper.fromMapper(new EwaFunctionMapper(lambertLike), {
                x: 0,
                y: 0,
                width: 256,
                height: 256,
              }),
            "auto",
            gpu,
            {
              viewport: { x: 0, y: 0, width: 256, height: 256 },
              preferredResampler: "ewa",
            }
          );

        it("should let auto run 256 × 256 outputs on GPU from the first distortion", async () => {
          const cold = wrapGpu(gpuObject);
          const coldResult = await autoJob(cold);
          expect(coldResult.backend).toBe("cpu");
          expect(coldResult.fallbackReason).toBe("below-auto-threshold");
          expect(cold.adapterRequests).toBe(0);

          const prepared = wrapGpu(gpuObject);
          expect(await prepareGpu({ gpu: prepared })).toBeUndefined();
          expect(prepared.adapterRequests).toBe(1);
          const result = await autoJob(prepared);
          expect(result.backend).toBe("gpu");
          expect(result.fallbackReason).toBeUndefined();
          // The device is cached: no new request.
          expect(prepared.adapterRequests).toBe(1);
        });

        it("should compile the warm-up pipelines ahead", async () => {
          let modules = 0;
          const prepared = wrapGpu(gpuObject, () => ({
            onCreateShaderModule: () => {
              modules++;
            },
          }));
          const warmUpMapper = GridMapper.fromMapper(
            new EwaFunctionMapper(warp64),
            { x: 0, y: 0, width: 16, height: 16 }
          );
          expect(
            await prepareGpu({
              gpu: prepared,
              warmUp: [
                {
                  distortion: warmUpMapper,
                  options: {
                    preferredResampler: "ewa",
                    virtualPixelMethod: VirtualPixelMethod.EDGE,
                    interpolationMethod: InterpolationMethod.BILINEAR,
                  },
                },
              ],
            })
          ).toBeUndefined();
          expect(modules).toBe(1);
          const result = await autoJob(prepared);
          expect(result.backend).toBe("gpu");
          expect(modules).toBe(1);
        });

        it("should resolve with the reason when not ready", async () => {
          const unregistered = serviceContainer.createChild();
          unregistered.register("GpuBackend", () => undefined);
          expect(
            await prepareGpu({ gpu: gpuObject, container: unregistered })
          ).toBe("gpu-not-registered");
          const noAdapter = {
            requestAdapter: () => Promise.resolve(null),
          } as unknown as GPU;
          expect(await prepareGpu({ gpu: noAdapter })).toBe("no-adapter");
          if (typeof navigator === "undefined" || !navigator.gpu) {
            expect(await prepareGpu()).toBe("webgpu-unavailable");
          }
          expect(
            await prepareGpu({
              gpu: gpuObject,
              warmUp: [
                {
                  distortion: new FunctionMapper(warp64),
                  options: { preferredResampler: "point" },
                },
              ],
            })
          ).toBe("unsupported-mapper");
        });
      });
    }
  );
}
