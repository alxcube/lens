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
    // Minimum supported browsers, pinned so a Vite upgrade can't change them
    // silently. This is Vite's "baseline-widely-available" default since Vite 7;
    // changing it is a compatibility change for users and must be documented
    // (getting-started "Browser support", changelog).
    target: ["chrome111", "edge111", "firefox114", "safari16.4", "ios16.4"],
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
