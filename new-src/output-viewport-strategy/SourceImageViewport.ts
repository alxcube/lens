import type { OutputViewportStrategy } from "./OutputViewportStrategy";
import type { ImageAdapter } from "../image-adapter/ImageAdapter";
import { Viewport } from "../image-adapter/Viewport";

export class SourceImageViewport implements OutputViewportStrategy {
  readonly priority = 3;

  getOutputViewport(image: ImageAdapter<unknown>): Viewport {
    return image.getViewport().clone();
  }

  match(): true {
    return true;
  }
}
