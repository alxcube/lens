import {
  AbstractImageAdapter,
  type ImageAdapter,
  type Color,
} from "../../new-src";
import { createFakeImage } from "./FakeImage";
import type { FakeImage } from "./FakeImage";

export interface FakeImageAdapterOptions {
  averageColor?: Color;
}

export function createFakeImageAdapter(
  image: FakeImage,
  options: FakeImageAdapterOptions = {}
): FakeImageAdapter {
  return new FakeImageAdapter(image, options);
}
export class FakeImageAdapter
  extends AbstractImageAdapter<FakeImage>
  implements ImageAdapter<FakeImage>
{
  private readonly averageColor: Color;

  constructor(private image: FakeImage, options: FakeImageAdapterOptions = {}) {
    super(image.width, image.height);
    const { averageColor = [0, 0, 0, 0] } = options;
    this.averageColor = averageColor;
  }

  getAverageColor(): Color {
    return this.averageColor;
  }

  getImagePixelColor(): Color {
    return [0, 0, 0, 0];
  }

  getResource(): Promise<FakeImage> {
    return Promise.resolve(this.image);
  }

  protected prepareBlank(
    width: number,
    height: number
  ): Promise<ImageAdapter<FakeImage>> {
    return Promise.resolve(
      createFakeImageAdapter(createFakeImage(width, height))
    );
  }

  protected resize(
    width: number,
    height: number
  ): Promise<ImageAdapter<FakeImage>> {
    return this.prepareBlank(width, height);
  }

  setImagePixelColor(): void {
    return;
  }

  commit(): Promise<ImageAdapter<FakeImage>> {
    return Promise.resolve(this);
  }
}
