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
            // WebGPU in headless Chrome: SwiftShader (software, the same on
            // every machine and in CI). LENS_BROWSER_GPU=hardware uses the
            // machine's GPU through Vulkan instead.
            args:
              process.env.LENS_BROWSER_GPU === "hardware"
                ? [
                    "--enable-unsafe-webgpu",
                    "--ignore-gpu-blocklist",
                    "--enable-features=Vulkan",
                    "--use-gl=angle",
                    "--use-angle=vulkan",
                  ]
                : ["--enable-unsafe-webgpu"],
          },
        }),
        instances: [{ browser: "chromium" }],
      },
    },
  })
);
