import type { OutputViewportStrategy } from "./OutputViewportStrategy";
import type { ImageAdapter, Viewport } from "../image-adapter";

export class SourceImageViewport implements OutputViewportStrategy {
  readonly priority = 3;

  getOutputViewport(image: ImageAdapter<unknown>): Viewport {
    return image.getViewport().clone();
  }

  match(): true {
    return true;
  }
}
