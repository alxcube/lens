import { defineConfig } from "vite";
import { resolve } from "path";
import dts from "unplugin-dts/vite";
import banner from "vite-plugin-banner";
import packageInfo from "./package.json" with { type: "json" };

export default defineConfig({
  plugins: [
    dts({
      insertTypesEntry: true,
      outDirs: "./dist/types",
      strictOutput: false,
      include: "./src",
    }),
    banner(
      `${packageInfo.name} ${
        packageInfo.version
      }\n© 2020-${new Date().getFullYear()} ${packageInfo.author}\nLicense: ${
        packageInfo.license
      }`
    ),
  ],
  build: {
    sourcemap: true,
    minify: "terser",
    terserOptions: {
      format: { comments: false, preserve_annotations: true },
    },
    lib: {
      entry: resolve(import.meta.dirname, "src/index.ts"),
      name: "lens",
      fileName: "lens",
    },
  },
});
