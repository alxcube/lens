/**
 * Generates the distortion gallery images of the docs home page
 * (docs/public/images/home/*.webp) with Lens itself.
 *
 * Usage (from the repository root, needs ImageMagick `magick` in PATH only to
 * decode the JPEG source and encode WebP):
 *
 *   npx tsx docs/scripts/generate-home-gallery.ts
 */
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { distort, type DistortionServiceOptions } from "../../src";
import { readPng, writePng } from "../../compare/lib/png";

const docsDir = fileURLToPath(new URL("../", import.meta.url));
const sourcePath = join(
  docsDir,
  "public/images/examples/affine/test-table.jpg"
);
const outDir = join(docsDir, "public/images/home");
const magick = process.env.MAGICK || "magick";

// Source: the test card, 400x320.
const W = 400;
const H = 320;

interface Tile {
  name: string;
  distortion: string;
  args: number[];
  options?: DistortionServiceOptions;
}

const cornersPinned = [0, 0, 0, 0, W, 0, W, 0, 0, H, 0, H, W, H, W, H];

function wave(a: number, t: number): number[] {
  const args: number[] = [];
  for (let j = 0; j < 4; j++) {
    for (let i = 0; i < 4; i++) {
      const u = (i * W) / 3;
      const v = (j * H) / 3;
      args.push(
        u,
        v,
        u + t * W * (0.5 - u / W) * (1 - v / H),
        v + a * H * Math.sin((2 * Math.PI * u) / W)
      );
    }
  }
  return args;
}

const tiles: Tile[] = [
  {
    name: "srt",
    distortion: "ScaleRotateTranslate",
    args: [0.8, -25],
    options: { viewport: "bestFit" },
  },
  {
    name: "perspective",
    distortion: "Perspective",
    args: [0, 0, 20, 70, W, 0, 330, 0, 0, H, 20, 250, W, H, 330, H],
  },
  {
    name: "bilinear",
    distortion: "BilinearForward",
    args: [0, 0, 60, 20, W, 0, 380, 70, 0, H, 0, 300, W, H, 300, H],
  },
  {
    name: "polynomial",
    distortion: "Polynomial",
    // Cubic fit to a 4x4 grid of control points: a sine wave down the image
    // and a taper to the top. (16 points that don't share rows keep the fit
    // well-conditioned.)
    args: [3, ...wave(0.1, 0.15)],
  },
  { name: "arc", distortion: "Arc", args: [150] },
  { name: "barrel", distortion: "Barrel", args: [0.25, 0, 0] },
  {
    name: "polar",
    distortion: "Polar",
    args: [0],
    options: { viewport: "bestFit" },
  },
  {
    name: "cylinder",
    distortion: "Cylinder2Plane",
    args: [120],
    options: { viewport: "bestFit" },
  },
  {
    name: "shepards",
    distortion: "Shepards",
    args: [
      ...cornersPinned,
      W / 2,
      H / 2,
      W / 2 + 60,
      H / 2 - 35,
      W / 4,
      (H * 3) / 4,
      W / 4 - 30,
      (H * 3) / 4 + 30,
    ],
  },
];

mkdirSync(outDir, { recursive: true });
const tmp = mkdtempSync(join(tmpdir(), "lens-home-"));
try {
  const sourcePng = join(tmp, "source.png");
  execFileSync(magick, [
    sourcePath,
    "-resize",
    `${W}x${H}!`,
    `PNG32:${sourcePng}`,
  ]);
  const source = readPng(sourcePng);

  for (const tile of tiles) {
    const { image } = await distort(
      source,
      tile.distortion as "Arc",
      tile.args,
      tile.options
    );
    const png = join(tmp, `${tile.name}.png`);
    writePng(png, image.getResource());
    const out = join(outDir, `${tile.name}.webp`);
    execFileSync(magick, [png, "-trim", "+repage", "-quality", "82", out]);
    console.log(out);
  }
} finally {
  rmSync(tmp, { recursive: true, force: true });
}
