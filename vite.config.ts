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
    // silently. Same as Lens 2.0 (Vite 5's "modules" default). Changing it is a
    // compatibility change for users and must be documented (getting-started
    // "Browser support", changelog). `npm run build` checks the bundle syntax
    // against ES2020 (`check:syntax`).
    target: ["es2020", "edge88", "firefox78", "chrome87", "safari14"],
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
