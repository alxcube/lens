import { Viewport } from "../pixel-accessor";
import type { Color } from "../types";
import type { ImageAdapter } from "./ImageAdapter";

/**
 * Tolerance for float error in `(origin + index) - origin` with a fractional
 * viewport origin, which may come out just below the index.
 */
const PIXEL_INDEX_TOLERANCE = 1e-6;

/**
 * Converts a viewport coordinate to a pixel index: the pixel whose cell
 * `[origin + index, origin + index + 1)` holds the coordinate.
 *
 * @param coordinate Viewport coordinate.
 * @param origin Viewport origin (`x1` or `y1`), may be fractional.
 */
function toPixelIndex(coordinate: number, origin: number): number {
  return Math.floor(coordinate - origin + PIXEL_INDEX_TOLERANCE);
}

/**
 * Adds virtual viewport offset support to ImageAdapter. Pixel `(i, j)` of the
 * wrapped adapter is at viewport position `(x1 + i, y1 + j)`, also with a
 * fractional origin.
 */
export class VirtualViewportProxy<
  ResourceType,
> implements ImageAdapter<ResourceType> {
  /**
   * @inheritDoc
   */
  readonly width: number;

  /**
   * @inheritDoc
   */
  readonly height: number;

  /**
   * Virtual viewport X offset.
   * @private
   */
  private offsetX: number;

  /**
   * Virtual viewport Y offset.
   * @private
   */
  private offsetY: number;

  /**
   * VirtualViewportProxy constructor.
   *
   * @param adapter
   */
  constructor(private readonly adapter: ImageAdapter<ResourceType>) {
    ({ x1: this.offsetX, y1: this.offsetY } = adapter.getViewport());
    ({ width: this.width, height: this.height } = adapter);
  }

  /**
   * Returns wrapped ImageAdapter.
   */
  getAdapter(): ImageAdapter<ResourceType> {
    return this.adapter;
  }

  /**
   * @inheritDoc
   */
  getPixelColor(x: number, y: number): Color {
    return this.adapter.getPixelColor(
      toPixelIndex(x, this.offsetX),
      toPixelIndex(y, this.offsetY)
    );
  }

  /**
   * @inheritDoc
   */
  setPixelColor(x: number, y: number, color: Color): void {
    this.adapter.setPixelColor(
      toPixelIndex(x, this.offsetX),
      toPixelIndex(y, this.offsetY),
      color
    );
  }

  /**
   * @inheritDoc
   */
  getViewport(): Viewport {
    return this.adapter.getViewport();
  }

  /**
   * @inheritDoc
   */
  setViewport(viewport: Viewport): void {
    this.adapter.setViewport(viewport);
    ({ x1: this.offsetX, y1: this.offsetY } = viewport);
  }

  /**
   * @inheritDoc
   */
  getBackgroundColor(): Color {
    return this.adapter.getBackgroundColor();
  }

  /**
   * @inheritDoc
   */
  setBackgroundColor(color: Color): void {
    this.adapter.setBackgroundColor(color);
  }

  /**
   * @inheritDoc
   */
  getAverageColor(): Color {
    return this.adapter.getAverageColor();
  }

  /**
   * @inheritDoc
   */
  getQuantumRange(): number {
    return this.adapter.getQuantumRange();
  }

  /**
   * @inheritDoc
   */
  getBlank(viewport: Viewport): ImageAdapter<ResourceType> {
    const blank = this.adapter.getBlank(viewport);
    return new VirtualViewportProxy(blank);
  }

  /**
   * @inheritDoc
   */
  scale(scale: number): ImageAdapter<ResourceType> {
    const scaled = this.adapter.scale(scale);
    return new VirtualViewportProxy(scaled);
  }

  /**
   * @inheritDoc
   */
  getResource(): ResourceType {
    return this.adapter.getResource();
  }

  /**
   * @inheritDoc
   */
  commit(): void {
    return this.adapter.commit();
  }
}
