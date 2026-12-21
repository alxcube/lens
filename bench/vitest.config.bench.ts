import browserConfig from "../vitest.config.browser.ts";

// The browser test config, running only bench/*.bench-browser.ts.
const config = { ...browserConfig };
config.test = {
  ...config.test,
  include: ["bench/**/*.bench-browser.ts"],
  silent: false,
  env: {
    VITE_BENCH_CASES: process.env.BENCH_CASES ?? "affine",
    VITE_BENCH_SIZES: process.env.BENCH_SIZES ?? "256,1024,4096",
    VITE_BENCH_GROUPS: process.env.BENCH_GROUPS ?? "horizon,tiles,split",
  },
};
export default config;
