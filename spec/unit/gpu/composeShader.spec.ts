import { describe, expect, it } from "vitest";
import { Affine } from "../../../src";
import {
  affineSnippet,
  bilinearSnippet,
  composeShader,
  edgeSnippet,
  encodeParams,
  getShaderKey,
  nearestSnippet,
  PARAMS_SIZE,
  pointResamplerProgram,
} from "../../../src/gpu/internal";

const mapper = affineSnippet.compile(new Affine([1, 0, 0, 0, 1, 0]));

const components = {
  mapper,
  virtualPixel: edgeSnippet,
  interpolation: bilinearSnippet,
  resampler: pointResamplerProgram,
};

describe("composeShader() function", () => {
  it("should contain the prelude, every snippet and the entry point", () => {
    const code = composeShader(components);
    expect(code).toContain("struct LensParams");
    expect(code).toContain(mapper.code);
    expect(code).toContain(edgeSnippet.code);
    expect(code).toContain(bilinearSnippet.code);
    expect(code).toContain(pointResamplerProgram.code);
    expect(code).toContain("fn main(");
  });

  it("should define each fixed-signature function exactly once", () => {
    const code = composeShader(components);
    for (const name of [
      "lens_reverse_map",
      "lens_validity",
      "lens_partial_derivatives",
      "lens_resample",
      "lens_virtual_pixel",
      "lens_interpolate",
      "lens_pixel",
      "lens_resample_footprint",
      "lens_output_point",
    ]) {
      expect(code.split(`fn ${name}(`)).toHaveLength(2);
    }
  });
});

describe("getShaderKey() function", () => {
  it("should differ per combination", () => {
    expect(getShaderKey(components)).toBe("affine|edge|bilinear|point");
    expect(getShaderKey({ ...components, interpolation: nearestSnippet })).toBe(
      "affine|edge|nearest|point"
    );
  });
});

describe("encodeParams() function", () => {
  it("should write LensParams in the WGSL uniform layout", () => {
    const buffer = encodeParams({
      matte: [0.1, 0.2, 0.3, 0.4],
      background: [1, 0, 0.5, 1],
      outOrigin: [-3, 4],
      srcOffset: [5, -6],
      outSize: [640, 480],
      srcSize: [320, 240],
      scaling: 0.5,
      seed: 0xdeadbeef,
      rows: [8, 120],
    });
    expect(buffer.byteLength).toBe(PARAMS_SIZE);
    const f32 = new Float32Array(buffer);
    const u32 = new Uint32Array(buffer);
    expect(Array.from(f32.slice(0, 4))).toEqual(
      Array.from(new Float32Array([0.1, 0.2, 0.3, 0.4]))
    );
    expect(Array.from(f32.slice(4, 12))).toEqual([1, 0, 0.5, 1, -3, 4, 5, -6]);
    expect(Array.from(u32.slice(12, 16))).toEqual([640, 480, 320, 240]);
    expect(f32[16]).toBe(0.5);
    expect(u32[17]).toBe(0xdeadbeef);
    expect(Array.from(u32.slice(18, 20))).toEqual([8, 120]);
  });

  it("should write the tile, region, loop shift, heavy pixel and column fields", () => {
    const buffer = encodeParams({
      matte: [0, 0, 0, 0],
      background: [0, 0, 0, 0],
      outOrigin: [0, 0],
      srcOffset: [0, 0],
      outSize: [640, 480],
      srcSize: [320, 240],
      scaling: 1,
      tile: { origin: [64, 32], size: [128, 16] },
      region: { origin: [-1, 5], size: [100, 50] },
      loopShift: 641,
      heavyThreshold: 8192,
      heavyStart: 3,
      heavyCount: 7,
      heavyBase: 11,
      cols: [16, 96],
    });
    const f32 = new Float32Array(buffer);
    const u32 = new Uint32Array(buffer);
    const i32 = new Int32Array(buffer);
    expect(Array.from(u32.slice(18, 24))).toEqual([0, 16, 64, 32, 128, 16]);
    expect(Array.from(i32.slice(24, 26))).toEqual([-1, 5]);
    expect(Array.from(u32.slice(26, 29))).toEqual([100, 50, 641]);
    expect(f32[29]).toBe(8192);
    expect(Array.from(u32.slice(30, 36))).toEqual([1, 3, 7, 16, 96, 11]);
  });

  it("should default the tile to the target, the region to the source and the cost pass to off", () => {
    const u32 = new Uint32Array(
      encodeParams({
        matte: [0, 0, 0, 0],
        background: [0, 0, 0, 0],
        outOrigin: [0, 0],
        srcOffset: [0, 0],
        outSize: [640, 480],
        srcSize: [320, 240],
        scaling: 1,
      })
    );
    expect(Array.from(u32.slice(18, 28))).toEqual([
      0, 480, 0, 0, 640, 480, 0, 0, 320, 240,
    ]);
    expect(Array.from(u32.slice(28, 36))).toEqual([0, 0, 0, 0, 0, 0, 640, 0]);
  });

  it("should default the seed to 0 and the rows to all", () => {
    const buffer = encodeParams({
      matte: [0, 0, 0, 0],
      background: [0, 0, 0, 0],
      outOrigin: [0, 0],
      srcOffset: [0, 0],
      outSize: [1, 1],
      srcSize: [1, 1],
      scaling: 1,
    });
    expect(new Uint32Array(buffer)[17]).toBe(0);
    expect(Array.from(new Uint32Array(buffer).slice(18, 20))).toEqual([0, 1]);
  });
});
