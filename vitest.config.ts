import { fileURLToPath } from "node:url";
import { mergeConfig } from "vite";
import { configDefaults, defineConfig } from "vitest/config";
import viteConfig from "./vite.config";

export default mergeConfig(
  viteConfig,
  defineConfig({
    test: {
      exclude: [...configDefaults.exclude, ".claude/**", "**/*.browser.*"],
      root: fileURLToPath(new URL("./", import.meta.url)),
    },
  })
);
