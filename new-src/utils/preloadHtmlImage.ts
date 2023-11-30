/**
 * Preloads image.
 *
 * @param src Image url/data-url.
 * @param image Use specified HTMLImageElement as preloader. Creates new if null.
 * @returns Promise resolving preloaded HTMLImageElement.
 * @public
 */
export function preloadHtmlImage(
  src: string,
  image = new Image()
): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const cleanup = () => {
      image.onload = null;
      image.onerror = null;
    };

    image.onload = () => {
      cleanup();
      resolve(image);
    };

    image.onerror = () => {
      cleanup();
      reject(new Error(`Couldn't load image "${src}"`));
    };
    image.src = src;
  });
}
