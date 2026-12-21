import browserConfig from "../vitest.config.browser.ts";

// The browser test config, running only bench/*.bench-browser.ts.
const config = { ...browserConfig };
config.test = {
  ...config.test,
  include: ["bench/**/*.bench-browser.ts"],
  silent: false,
};
export default config;
