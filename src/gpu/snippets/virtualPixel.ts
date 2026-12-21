import { VirtualPixelMethod } from "../../pixel-accessor";
import type { WgslSnippet } from "./WgslSnippet";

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
 * Virtual pixel snippets by method. Methods missing here run on CPU.
 * @internal
 */
export const virtualPixelSnippets: ReadonlyMap<
  VirtualPixelMethod,
  WgslSnippet
> = new Map([[VirtualPixelMethod.EDGE, edgeSnippet]]);
