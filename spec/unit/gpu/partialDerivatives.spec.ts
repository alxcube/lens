import { describe, expect, it } from "vitest";
import { InterpolationMethod, isEwaReversePixelMapper } from "../../../src";
import {
  composeShader,
  edgeSnippet,
  findMapperSnippet,
  nearestSnippet,
} from "../../../src/gpu/internal";
import { GPU_CASES, runGpuCase } from "../../helper/gpuCpuComparison";
import { getNodeTestGpu } from "../../helper/nodeTestGpu";

const gpu = await getNodeTestGpu();

/**
 * Grid points per axis over the output viewport.
 */
const GRID = 17;

/**
 * Test entry point: lens_partial_derivatives() at the points in
 * lens_resampler (x, y pairs), written to lens_dst as f32 bits.
 */
const DERIVATIVES_ENTRY = /* wgsl */ `
fn lens_resample(p: vec2f, uv: vec2f) -> vec4f {
  return vec4f(0.0);
}

fn lens_resample_footprint(p: vec2f, uv: vec2f) -> vec4f {
  return vec4f(0.0);
}

@compute @workgroup_size(64)
fn lens_test_derivatives(@builtin(global_invocation_id) id: vec3u) {
  // Uses lens_coeffs in every program, so the auto layout has it.
  _ = lens_coeffs[0];
  let count = arrayLength(&lens_resampler) / 2u;
  if (id.x >= count) {
    return;
  }
  let d = lens_partial_derivatives(vec2f(lens_resampler[id.x * 2u], lens_resampler[id.x * 2u + 1u]));
  for (var k = 0u; k < 4u; k++) {
    lens_dst[id.x * 4u + k] = bitcast<u32>(d[k]);
  }
}
`;

/**
 * Evaluates the WGSL partial derivatives at given points.
 *
 * @param device
 * @param code
 * @param coefficients
 * @param points x, y pairs.
 */
async function evaluate(
  device: GPUDevice,
  code: string,
  coefficients: ArrayLike<number>,
  points: number[]
): Promise<Float32Array> {
  const module = device.createShaderModule({ code });
  const pipeline = await device.createComputePipelineAsync({
    layout: "auto",
    compute: { module, entryPoint: "lens_test_derivatives" },
  });
  const count = points.length / 2;
  const create = (data: Float32Array | null, size: number, usage: number) => {
    const buffer = device.createBuffer({ size, usage });
    if (data) {
      device.queue.writeBuffer(buffer, 0, data);
    }
    return buffer;
  };
  const coeffs = create(
    new Float32Array(coefficients),
    coefficients.length * 4,
    0x80 | 0x08
  );
  const input = create(
    new Float32Array(points),
    points.length * 4,
    0x80 | 0x08
  );
  const output = create(null, count * 16, 0x80 | 0x04);
  const read = create(null, count * 16, 0x01 | 0x08);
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
  encoder.copyBufferToBuffer(output, 0, read, 0, count * 16);
  device.queue.submit([encoder.finish()]);
  await read.mapAsync(0x0001);
  const result = new Float32Array(read.getMappedRange().slice(0));
  read.unmap();
  [coeffs, input, output, read].forEach((buffer) => buffer.destroy());
  return result;
}

describe.skipIf("skipReason" in gpu)(
  "lens_partial_derivatives() of every mapper snippet",
  async () => {
    const device =
      "gpu" in gpu
        ? await (await gpu.gpu.requestAdapter())!.requestDevice()
        : (undefined as unknown as GPUDevice);

    // The mapper and output viewport as a CPU run leaves them (best fit
    // changes some mappers). Points cover the output, pixel centres and
    // off-centre positions.
    for (const testCase of GPU_CASES) {
      it(`should match getPartialDerivatives(): ${testCase.name}`, async () => {
        const result = await runGpuCase(
          testCase,
          InterpolationMethod.NEAREST,
          "cpu"
        );
        const mapper = result.distortion;
        expect(isEwaReversePixelMapper(mapper)).toBe(true);
        if (!isEwaReversePixelMapper(mapper)) {
          return;
        }
        const viewport = result.image.getViewport();
        const program = findMapperSnippet(mapper)!.compile(mapper);
        const points: number[] = [];
        for (let j = 0; j < GRID; j++) {
          for (let i = 0; i < GRID; i++) {
            points.push(
              viewport.x1 + ((viewport.getWidth() - 1) * i) / (GRID - 1) + 0.37,
              viewport.y1 + ((viewport.getHeight() - 1) * j) / (GRID - 1) + 0.61
            );
          }
        }
        const code = composeShader({
          mapper: program,
          virtualPixel: edgeSnippet,
          interpolation: nearestSnippet,
          resampler: { key: "test", code: DERIVATIVES_ENTRY },
        });
        const derivatives = await evaluate(
          device,
          code,
          program.coefficients({ viewport, scaling: 1 }),
          points
        );
        let worst = 0;
        for (let k = 0; k < points.length / 2; k++) {
          // Derivatives of invalid points are never used (GridMapper cells
          // without a place have zeros as their missing places).
          if (mapper.getValidity(points[k * 2], points[k * 2 + 1], 1) <= 0) {
            continue;
          }
          const expected = mapper.getPartialDerivatives(
            points[k * 2],
            points[k * 2 + 1]
          );
          // Relative to the largest entry of the Jacobian at the point: f32
          // rounding of the coordinates and coefficients, amplified near a
          // horizon.
          const norm = Math.max(1e-6, ...expected.map(Math.abs));
          for (let c = 0; c < 4; c++) {
            worst = Math.max(
              worst,
              Math.abs(derivatives[k * 4 + c] - expected[c]) / norm
            );
          }
        }
        // Measured (NVIDIA, Dawn): <= 2e-6 relative for most mappers, up to
        // 2.4e-5 for Polar at 512 px (the 1 / r term far from the centre)
        // and next to the Perspective and Plane2Cylinder horizons.
        expect(worst).toBeLessThan(1e-4);
      });
    }
  }
);
