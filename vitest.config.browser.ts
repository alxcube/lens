import { fileURLToPath } from "node:url";
import { mergeConfig } from "vite";
import { configDefaults, defineConfig } from "vitest/config";
import { playwright } from "@vitest/browser-playwright";
import viteConfig from "./vite.config";

export default mergeConfig(
  viteConfig,
  defineConfig({
    test: {
      include: ["**/*.browser.spec.*"],
      exclude: [...configDefaults.exclude, ".claude/**"],
      root: fileURLToPath(new URL("./", import.meta.url)),
      browser: {
        enabled: true,
        headless: true,
        // Uses the locally installed Google Chrome. Set PLAYWRIGHT_CHANNEL=""
        // to use Playwright's bundled Chromium (`npx playwright install chromium`).
        provider: playwright({
          launchOptions: {
            channel: process.env.PLAYWRIGHT_CHANNEL ?? "chrome",
          },
        }),
        instances: [{ browser: "chromium" }],
      },
    },
  })
);
