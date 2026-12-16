import { fileURLToPath } from "node:url";
import { configDefaults, defineConfig } from "vitest/config";

/**
 * Lens vs ImageMagick fidelity comparison (`npm run compare`). Separate from
 * the unit test configs, which never pick up *.compare.ts files.
 */
export default defineConfig({
  test: {
    include: ["compare/**/*.compare.ts"],
    exclude: [...configDefaults.exclude, ".claude/**"],
    root: fileURLToPath(new URL("./", import.meta.url)),
    environment: "node",
    globalSetup: ["compare/globalSetup.ts"],
    testTimeout: 120_000,
  },
});
