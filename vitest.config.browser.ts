import { fileURLToPath } from "node:url";
import { mergeConfig } from "vite";
import { configDefaults, defineConfig } from "vitest/config";
import viteConfig from "./vite.config";

export default mergeConfig(
  viteConfig,
  defineConfig({
    test: {
      include: ["**/*.browser.spec.*"],
      exclude: [...configDefaults.exclude],
      root: fileURLToPath(new URL("./", import.meta.url)),
      browser: {
        enabled: true,
        name: "chrome",
        // Headless Chrome when process.env.CI is set (see the provider).
        provider: fileURLToPath(
          new URL("./spec/webdriverioHeadlessProvider.ts", import.meta.url)
        ),
      },
    },
  })
);
