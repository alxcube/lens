import type { GpuFallbackReason } from "../distortion-processing";
import type { ImageAdapter } from "../image-adapter";
import { VirtualPixelMethod } from "../pixel-accessor";

/**
 * Rectangle of image pixels.
 * @internal
 */
export interface PixelRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

/**
 * Largest output tile (bytes of RGBA) read back at once, so that the
 * device memory of a run (the tile and its read-back copy) stays bounded
 * whatever the output size: 64 MiB, a 4096 × 4096 tile. Outputs up to that
 * size run in one tile.
 * @internal
 */
export const MAX_TILE_BYTES = 64 * 1024 * 1024;

/**
 * Largest tile height (rows): bounds the per-row cost buffers.
 * @internal
 */
export const MAX_TILE_ROWS = 16384;

/**
 * Output pixel grid: target pixel (i, j) is at viewport position
 * (origin + (i, j)), as in the CPU loop (ReversePixelMappingProcessor).
 * @internal
 */
export interface OutputGeometry {
  /**
   * Viewport origin (x1, y1), may be fractional.
   */
  origin: [number, number];

  /**
   * Target image size.
   */
  width: number;
  height: number;
}

/**
 * Returns the output pixel grid, or the reason the GPU can't render it.
 *
 * @internal
 * @param target
 */
export function outputGeometry(
  target: ImageAdapter<unknown>
): OutputGeometry | GpuFallbackReason {
  const viewport = target.getViewport();
  const { width, height } = target;
  // Pixel indices (u32 in the shader).
  if (width * height >= 2 ** 32) {
    return "image-too-large";
  }
  return { origin: [viewport.x1, viewport.y1], width, height };
}

/**
 * Splits the output into tiles of at most `maxBytes` RGBA bytes, at most
 * MAX_TILE_ROWS rows and `maxWidth` columns: full-width strips where a row
 * fits, otherwise column ranges of single rows.
 *
 * @internal
 * @param width
 * @param height
 * @param maxBytes
 * @param maxWidth Largest tile width (the dispatch limit).
 */
export function planTiles(
  width: number,
  height: number,
  maxBytes: number,
  maxWidth: number
): PixelRect[] {
  const tileWidth = Math.max(1, Math.min(width, maxWidth, maxBytes / 4));
  const columns = Math.ceil(width / tileWidth);
  const stripWidth = Math.ceil(width / columns);
  const rows = Math.max(
    1,
    Math.min(MAX_TILE_ROWS, height, Math.floor(maxBytes / (stripWidth * 4)))
  );
  const tiles: PixelRect[] = [];
  for (let y = 0; y < height; y += rows) {
    for (let x = 0; x < width; x += stripWidth) {
      tiles.push({
        x,
        y,
        width: Math.min(stripWidth, width - x),
        height: Math.min(rows, height - y),
      });
    }
  }
  return tiles;
}

/**
 * Splits a tile in two halves along its longer side, or returns undefined
 * if it is a single pixel.
 *
 * @internal
 * @param tile
 */
export function splitTile(tile: PixelRect): [PixelRect, PixelRect] | undefined {
  if (tile.width === 1 && tile.height === 1) {
    return undefined;
  }
  if (tile.width >= tile.height) {
    const half = Math.ceil(tile.width / 2);
    return [
      { ...tile, width: half },
      { ...tile, x: tile.x + half, width: tile.width - half },
    ];
  }
  const half = Math.ceil(tile.height / 2);
  return [
    { ...tile, height: half },
    { ...tile, y: tile.y + half, height: tile.height - half },
  ];
}

/**
 * What a virtual pixel method reads, per axis, for an index outside the
 * source: "clamp" nothing beyond the nearest edge pixel (Edge) or nothing at
 * all (constant colors), "wrap" any index of that axis (tiles, mirror),
 * "any" any source pixel (random).
 */
type AxisReach = "clamp" | "wrap" | "any";

/**
 * Reach of the virtual pixel methods, [x, y].
 */
const VIRTUAL_PIXEL_REACH: ReadonlyMap<
  VirtualPixelMethod,
  [AxisReach, AxisReach]
> = new Map<VirtualPixelMethod, [AxisReach, AxisReach]>([
  [VirtualPixelMethod.EDGE, ["clamp", "clamp"]],
  [VirtualPixelMethod.BACKGROUND, ["clamp", "clamp"]],
  [VirtualPixelMethod.TRANSPARENT, ["clamp", "clamp"]],
  [VirtualPixelMethod.BLACK, ["clamp", "clamp"]],
  [VirtualPixelMethod.GRAY, ["clamp", "clamp"]],
  [VirtualPixelMethod.WHITE, ["clamp", "clamp"]],
  [VirtualPixelMethod.TILE, ["wrap", "wrap"]],
  [VirtualPixelMethod.MIRROR, ["wrap", "wrap"]],
  // Outside rows are the background; outside columns of inside rows wrap.
  [VirtualPixelMethod.HORIZONTAL_TILE, ["wrap", "clamp"]],
  [VirtualPixelMethod.VERTICAL_TILE, ["clamp", "wrap"]],
  [VirtualPixelMethod.HORIZONTAL_TILE_EDGE, ["wrap", "clamp"]],
  [VirtualPixelMethod.VERTICAL_TILE_EDGE, ["clamp", "wrap"]],
  [VirtualPixelMethod.RANDOM, ["any", "any"]],
]);

/**
 * Returns the source region holding every source pixel a tile reads, given
 * the bounding box of the image indices it reads ([min x, min y, max x,
 * max y], the footprint pass's result; outside the source for virtual
 * pixels) and the virtual pixel method, which decides what outside indices
 * read. Undefined for an empty box (the tile reads no source pixel).
 *
 * @internal
 * @param box
 * @param sourceWidth
 * @param sourceHeight
 * @param method
 */
export function sourceRegion(
  box: ArrayLike<number>,
  sourceWidth: number,
  sourceHeight: number,
  method: VirtualPixelMethod
): PixelRect | undefined {
  if (box[0] > box[2] || box[1] > box[3]) {
    return undefined;
  }
  const [reachX, reachY] = VIRTUAL_PIXEL_REACH.get(method) ?? ["any", "any"];
  const outsideX = box[0] < 0 || box[2] >= sourceWidth;
  const outsideY = box[1] < 0 || box[3] >= sourceHeight;
  const anyPixel =
    (reachX === "any" || reachY === "any") && (outsideX || outsideY);
  const axis = (
    min: number,
    max: number,
    size: number,
    outside: boolean,
    reach: AxisReach
  ): [number, number] => {
    if (anyPixel || (outside && reach === "wrap")) {
      return [0, size - 1];
    }
    const clamp = (v: number) => Math.min(size - 1, Math.max(0, v));
    return [clamp(min), clamp(max)];
  };
  const [x0, x1] = axis(box[0], box[2], sourceWidth, outsideX, reachX);
  const [y0, y1] = axis(box[1], box[3], sourceHeight, outsideY, reachY);
  return { x: x0, y: y0, width: x1 - x0 + 1, height: y1 - y0 + 1 };
}

/**
 * Copies a region of a straight RGBA image into a new array.
 *
 * @internal
 * @param rgba
 * @param width Image width.
 * @param region
 */
export function copyRegion(
  rgba: Uint8Array | Uint8ClampedArray,
  width: number,
  region: PixelRect
): Uint8Array {
  const out = new Uint8Array(region.width * region.height * 4);
  const rowBytes = region.width * 4;
  for (let y = 0; y < region.height; y++) {
    const from = ((region.y + y) * width + region.x) * 4;
    out.set(rgba.subarray(from, from + rowBytes), y * rowBytes);
  }
  return out;
}
