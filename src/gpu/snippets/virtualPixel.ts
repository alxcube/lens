import { VirtualPixelMethod } from "../../pixel-accessor";
import type { WgslSnippet } from "./WgslSnippet";

/*
 * Ports of the virtual pixel decorators
 * (src/pixel-accessor/virtual-pixel-decorator). lens_virtual_pixel() gets
 * the image indices (viewport offset removed) of a pixel outside the source
 * and returns its color in quantum units.
 */

/**
 * Edge virtual pixels: the nearest edge pixel (EdgeVirtualPixel).
 * @internal
 */
export const edgeSnippet: WgslSnippet = {
  key: "edge",
  code: /* wgsl */ `
fn lens_virtual_pixel(x: i32, y: i32) -> vec4f {
  let size = vec2i(lens_params.srcSize);
  return lens_source(clamp(x, 0, size.x - 1), clamp(y, 0, size.y - 1));
}
`,
};

/**
 * Background virtual pixels: the source's background color
 * (BackgroundVirtualPixel).
 * @internal
 */
export const backgroundVirtualPixelSnippet: WgslSnippet = {
  key: "background",
  code: /* wgsl */ `
fn lens_virtual_pixel(x: i32, y: i32) -> vec4f {
  return lens_params.background;
}
`,
};

/**
 * Constant color virtual pixels (ConstantVirtualPixel, as
 * BaseVirtualPixelDecoratorApplicator creates it for 8-bit images).
 *
 * @param key
 * @param color Quantum units.
 */
function constantSnippet(key: string, color: number[]): WgslSnippet {
  return {
    key,
    code: /* wgsl */ `
fn lens_virtual_pixel(x: i32, y: i32) -> vec4f {
  return vec4f(${color.map((c) => c.toFixed(1)).join(", ")});
}
`,
  };
}

/**
 * Transparent virtual pixels.
 * @internal
 */
export const transparentSnippet = constantSnippet("transparent", [0, 0, 0, 0]);

/**
 * Black virtual pixels.
 * @internal
 */
export const blackSnippet = constantSnippet("black", [0, 0, 0, 255]);

/**
 * Gray virtual pixels: QuantumRange / 2 = 127.5, as on CPU (written as 128).
 * @internal
 */
export const graySnippet = constantSnippet("gray", [127.5, 127.5, 127.5, 255]);

/**
 * White virtual pixels.
 * @internal
 */
export const whiteSnippet = constantSnippet("white", [255, 255, 255, 255]);

/**
 * Tile virtual pixels (TileVirtualPixel).
 * @internal
 */
export const tileSnippet: WgslSnippet = {
  key: "tile",
  code: /* wgsl */ `
fn lens_virtual_pixel(x: i32, y: i32) -> vec4f {
  let size = vec2i(lens_params.srcSize);
  return lens_source(
    lens_virtual_pixel_modulo(x, size.x).y,
    lens_virtual_pixel_modulo(y, size.y).y
  );
}
`,
};

/**
 * Mirror virtual pixels: odd tiles flipped (MirrorVirtualPixel).
 * @internal
 */
export const mirrorSnippet: WgslSnippet = {
  key: "mirror",
  code: /* wgsl */ `
fn lens_virtual_pixel(x: i32, y: i32) -> vec4f {
  let size = vec2i(lens_params.srcSize);
  let mx = lens_virtual_pixel_modulo(x, size.x);
  let my = lens_virtual_pixel_modulo(y, size.y);
  return lens_source(
    select(size.x - mx.y - 1, mx.y, (mx.x & 1) == 0),
    select(size.y - my.y - 1, my.y, (my.x & 1) == 0)
  );
}
`,
};

/**
 * HorizontalTile virtual pixels: tiled horizontally, background above and
 * below (HorizontalTileVirtualPixel).
 * @internal
 */
export const horizontalTileSnippet: WgslSnippet = {
  key: "horizontal-tile",
  code: /* wgsl */ `
fn lens_virtual_pixel(x: i32, y: i32) -> vec4f {
  let size = vec2i(lens_params.srcSize);
  if (y < 0 || y >= size.y) {
    return lens_params.background;
  }
  return lens_source(lens_virtual_pixel_modulo(x, size.x).y, y);
}
`,
};

/**
 * VerticalTile virtual pixels: tiled vertically, background left and right
 * (VerticalTileVirtualPixel).
 * @internal
 */
export const verticalTileSnippet: WgslSnippet = {
  key: "vertical-tile",
  code: /* wgsl */ `
fn lens_virtual_pixel(x: i32, y: i32) -> vec4f {
  let size = vec2i(lens_params.srcSize);
  if (x < 0 || x >= size.x) {
    return lens_params.background;
  }
  return lens_source(x, lens_virtual_pixel_modulo(y, size.y).y);
}
`,
};

/**
 * HorizontalTileEdge virtual pixels: tiled horizontally, nearest edge row
 * vertically (HorizontalTileEdgeVirtualPixel).
 * @internal
 */
export const horizontalTileEdgeSnippet: WgslSnippet = {
  key: "horizontal-tile-edge",
  code: /* wgsl */ `
fn lens_virtual_pixel(x: i32, y: i32) -> vec4f {
  let size = vec2i(lens_params.srcSize);
  return lens_source(
    lens_virtual_pixel_modulo(x, size.x).y,
    clamp(y, 0, size.y - 1)
  );
}
`,
};

/**
 * VerticalTileEdge virtual pixels: tiled vertically, nearest edge column
 * horizontally (VerticalTileEdgeVirtualPixel).
 * @internal
 */
export const verticalTileEdgeSnippet: WgslSnippet = {
  key: "vertical-tile-edge",
  code: /* wgsl */ `
fn lens_virtual_pixel(x: i32, y: i32) -> vec4f {
  let size = vec2i(lens_params.srcSize);
  return lens_source(
    clamp(x, 0, size.x - 1),
    lens_virtual_pixel_modulo(y, size.y).y
  );
}
`,
};

/**
 * Random virtual pixels (RandomVirtualPixel): a uniformly random source
 * pixel per read. The CPU draws from Math.random(); the shader from a PCG
 * hash (Jarzynski & Olano, "Hash Functions for GPU Rendering", 2020) of a
 * per-run seed, the output pixel and a per-invocation counter. Both are
 * uniform and differ from run to run, but they never give the same pixels.
 * @internal
 */
export const randomSnippet: WgslSnippet = {
  key: "random",
  code: /* wgsl */ `
// Reads of this invocation so far (private variables start at zero).
var<private> lens_random_counter: u32;

fn lens_random_pcg(v: u32) -> u32 {
  let state = v * 747796405u + 2891336453u;
  let word = ((state >> ((state >> 28u) + 4u)) ^ state) * 277803737u;
  return (word >> 22u) ^ word;
}

fn lens_virtual_pixel(x: i32, y: i32) -> vec4f {
  let h = lens_random_pcg(
    lens_random_pcg(
      lens_random_pcg(lens_params.seed + lens_random_counter) + lens_invocation.x
    ) + lens_invocation.y
  );
  lens_random_counter += 1u;
  let size = lens_params.srcSize;
  // Modulo bias: at most extent / 2^32.
  return lens_source(i32(h % size.x), i32(lens_random_pcg(h) % size.y));
}
`,
};

/**
 * Virtual pixel snippets by method. Every built-in method has one.
 * @internal
 */
export const virtualPixelSnippets: ReadonlyMap<
  VirtualPixelMethod,
  WgslSnippet
> = new Map([
  [VirtualPixelMethod.BACKGROUND, backgroundVirtualPixelSnippet],
  [VirtualPixelMethod.EDGE, edgeSnippet],
  [VirtualPixelMethod.MIRROR, mirrorSnippet],
  [VirtualPixelMethod.RANDOM, randomSnippet],
  [VirtualPixelMethod.TILE, tileSnippet],
  [VirtualPixelMethod.TRANSPARENT, transparentSnippet],
  [VirtualPixelMethod.BLACK, blackSnippet],
  [VirtualPixelMethod.GRAY, graySnippet],
  [VirtualPixelMethod.WHITE, whiteSnippet],
  [VirtualPixelMethod.HORIZONTAL_TILE, horizontalTileSnippet],
  [VirtualPixelMethod.VERTICAL_TILE, verticalTileSnippet],
  [VirtualPixelMethod.HORIZONTAL_TILE_EDGE, horizontalTileEdgeSnippet],
  [VirtualPixelMethod.VERTICAL_TILE_EDGE, verticalTileEdgeSnippet],
]);
