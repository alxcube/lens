import {
  type Color,
  ConstantVirtualPixel,
  EdgeVirtualPixel,
  ImageDataAdapter,
} from "../../../src";

/**
 * Creates an ImageDataAdapter from a row-major list of pixel colors.
 *
 * @param width
 * @param height
 * @param pixels
 */
export function createTestImage(
  width: number,
  height: number,
  pixels: Color[]
): ImageDataAdapter {
  if (pixels.length !== width * height) {
    throw new RangeError("Pixel count doesn't match image size");
  }
  return new ImageDataAdapter({
    width,
    height,
    data: new Uint8ClampedArray(pixels.flat()),
  });
}

/**
 * Wraps the image with transparent virtual pixels.
 *
 * @param image
 */
export function withTransparentVirtualPixels(image: ImageDataAdapter) {
  return new ConstantVirtualPixel(image, [0, 0, 0, 0]);
}

/**
 * Wraps the image with edge virtual pixels.
 *
 * @param image
 */
export function withEdgeVirtualPixels(image: ImageDataAdapter) {
  return new EdgeVirtualPixel(image);
}
