// Checks that the main bundles carry no GPU code and that the GPU subpath
// bundles import the main package instead of bundling it. Run by
// `npm run build` (check:split).
import { readFileSync } from "node:fs";

const read = (file) => readFileSync(new URL(`../dist/${file}`, import.meta.url), "utf8");

// Strings that survive minification.
const gpuMarkers = ["lens_interpolate", "createComputePipeline", "pack4x8unorm"];
const mainMarkers = ["RobidouxSharp", "Couldn't get canvas context"];

let failed = false;
const fail = (message) => {
  console.error(`check:split: ${message}`);
  failed = true;
};

for (const file of ["lens.js", "lens.umd.cjs"]) {
  const code = read(file);
  for (const marker of gpuMarkers) {
    if (code.includes(marker)) fail(`${file} contains GPU code ("${marker}")`);
  }
}
for (const file of ["gpu.js", "gpu.umd.cjs"]) {
  const code = read(file);
  for (const marker of mainMarkers) {
    if (code.includes(marker)) fail(`${file} bundles main code ("${marker}")`);
  }
  if (!code.includes("@alxcube/lens")) fail(`${file} doesn't import @alxcube/lens`);
}

if (failed) process.exit(1);
console.log("check:split: main bundles have no GPU code, gpu bundles share @alxcube/lens");
