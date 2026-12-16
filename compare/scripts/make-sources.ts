/**
 * Generates the synthetic source images in compare/sources/.
 *
 * Run once: `npx tsx compare/scripts/make-sources.ts`. The outputs are
 * committed; references are generated from them, so changing these images
 * means regenerating every reference that uses them.
 */
import { createImage, type RawImage, writePng } from "../lib/png";
import { sourcesDir } from "../lib/paths";
import { join } from "node:path";

const SIZE = 128;

function checkerboard(): RawImage {
  const image = createImage(SIZE, SIZE);
  const cell = 16;
  const dark = [32, 48, 96, 255];
  const light = [240, 224, 160, 255];
  for (let y = 0; y < SIZE; y++) {
    for (let x = 0; x < SIZE; x++) {
      const color =
        (Math.floor(x / cell) + Math.floor(y / cell)) % 2 ? light : dark;
      image.data.set(color, (y * SIZE + x) * 4);
    }
  }
  return image;
}

/**
 * RGB gradients with alpha fading from opaque (top-left) to fully transparent
 * (bottom-right), and a hard-edged fully transparent square in the middle.
 */
function gradientWithAlpha(): RawImage {
  const image = createImage(SIZE, SIZE);
  const max = SIZE - 1;
  for (let y = 0; y < SIZE; y++) {
    for (let x = 0; x < SIZE; x++) {
      const hole = x >= 56 && x < 72 && y >= 56 && y < 72;
      const alpha = hole ? 0 : Math.max(0, 255 - ((x + y) * 255) / (max * 1.6));
      image.data.set(
        [
          Math.round((x * 255) / max),
          Math.round((y * 255) / max),
          Math.round(255 - ((x + y) * 255) / (2 * max)),
          Math.round(alpha),
        ],
        (y * SIZE + x) * 4
      );
    }
  }
  return image;
}

writePng(join(sourcesDir, "checker.png"), checkerboard());
writePng(join(sourcesDir, "gradient.png"), gradientWithAlpha());
console.log(`Written checker.png and gradient.png to ${sourcesDir}`);
