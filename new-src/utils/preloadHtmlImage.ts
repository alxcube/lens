/**
 * Preloads image.
 *
 * @param src Image url/data-url.
 * @param [img=null] Use specified HTMLImageElement as preloader. Creates new if null.
 * @returns Promise resolving preloaded HTMLImageElement.
 * @public
 */
export function preloadHtmlImage(
  src: string,
  img: HTMLImageElement | null = null
): Promise<HTMLImageElement> {
  const image = img || new Image();

  return new Promise((resolve, reject) => {
    image.onload = () => {
      image.onload = null;
      image.onerror = null;
      resolve(image);
    };

    image.onerror = () => reject(new Error("Couldn't load image"));

    image.src = src;
  });
}
