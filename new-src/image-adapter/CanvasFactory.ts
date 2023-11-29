import type { ImageAdapterFactory } from "./ImageAdapterFactory";
import { type BrowserCanvas, Canvas } from "./Canvas";
import type { ImageAdapter } from "./ImageAdapter";

export class CanvasFactory implements ImageAdapterFactory<BrowserCanvas> {
  match(resource: unknown): boolean {
    return (
      (typeof HTMLCanvasElement !== "undefined" &&
        resource instanceof HTMLCanvasElement) ||
      (typeof OffscreenCanvas !== "undefined" &&
        resource instanceof OffscreenCanvas)
    );
  }

  create(resource: BrowserCanvas): ImageAdapter<BrowserCanvas> {
    return new Canvas(resource);
  }
}
