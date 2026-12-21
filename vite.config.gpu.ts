// Build of the `@alxcube/lens/gpu` subpath (dist/gpu.js, dist/gpu.umd.cjs),
// run after the main build (`npm run build`). Its types come from the main
// build's declarations (dist/types/gpu).
//
// Everything the GPU code imports from outside src/gpu is the main package:
// those imports become `@alxcube/lens` (UMD global `lens`) instead of being
// bundled, so the subpath shares the user's Lens instance (the service
// container, Affine class identity) and carries only GPU code.
import { defineConfig, type Plugin } from "vite";
import { dirname, resolve, sep } from "path";
import banner from "vite-plugin-banner";
import packageInfo from "./package.json" with { type: "json" };
import mainConfig from "./vite.config.ts";

const gpuDir = resolve(import.meta.dirname, "src/gpu");

const externalizeMain: Plugin = {
  name: "lens-gpu-externalize-main",
  enforce: "pre",
  resolveId(source, importer) {
    if (!importer || !source.startsWith(".")) {
      return null;
    }
    const target = resolve(dirname(importer), source);
    if (target === gpuDir || target.startsWith(gpuDir + sep)) {
      return null;
    }
    return { id: packageInfo.name, external: true };
  },
};

export default defineConfig({
  plugins: [
    externalizeMain,
    banner(
      `${packageInfo.name}/gpu ${
        packageInfo.version
      }\n© 2020-${new Date().getFullYear()} ${packageInfo.author}\nLicense: ${
        packageInfo.license
      }`
    ),
  ],
  build: {
    ...mainConfig.build,
    emptyOutDir: false,
    lib: {
      entry: resolve(gpuDir, "index.ts"),
      name: "lensGpu",
      fileName: "gpu",
    },
    rollupOptions: {
      external: [packageInfo.name],
      output: { globals: { [packageInfo.name]: "lens" } },
    },
  },
});
