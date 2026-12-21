// `npm run compare [-- --backend cpu|gpu] [vitest args]`: runs the compare
// cases with vitest (vitest.config.compare.ts). `--backend gpu` runs Lens on
// the WebGPU backend (Dawn, the `webgpu` package) and writes its report to
// compare/report-gpu/. Every other argument goes to vitest.
import { spawnSync } from "node:child_process";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { rootDir } from "../lib/paths";

const backends = ["cpu", "gpu"];
const args = process.argv.slice(2);
let backend = process.env.COMPARE_BACKEND || "cpu";
const vitestArgs: string[] = [];
for (let i = 0; i < args.length; i++) {
  const arg = args[i];
  if (arg === "--backend") {
    backend = args[++i] ?? "";
  } else if (arg.startsWith("--backend=")) {
    backend = arg.slice("--backend=".length);
  } else {
    vitestArgs.push(arg);
  }
}
if (!backends.includes(backend)) {
  console.error(
    `Unknown backend "${backend}", expected ${backends.join(" or ")}`
  );
  process.exit(2);
}

const require = createRequire(import.meta.url);
const vitest = join(
  dirname(require.resolve("vitest/package.json")),
  "vitest.mjs"
);
const result = spawnSync(
  process.execPath,
  [vitest, "--run", "--config", "vitest.config.compare.ts", ...vitestArgs],
  {
    cwd: rootDir,
    stdio: "inherit",
    env: { ...process.env, COMPARE_BACKEND: backend },
  }
);
process.exit(result.status ?? 1);
