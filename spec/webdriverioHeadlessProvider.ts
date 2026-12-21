/**
 * Vitest browser provider for the browser tests (`vitest.config.browser.ts`).
 *
 * It is vitest 0.34's built-in webdriverio provider, plus a working headless
 * mode for Chrome. The built-in provider passes `browser.headless` only as
 * `wdio:devtoolsOptions`, which ChromeDriver ignores, so Chrome always opens a
 * window and can't start on a machine without a display (CI). Here headless
 * Chrome gets `--headless=new` through `goog:chromeOptions`.
 *
 * `browser.headless` defaults to `true` when `process.env.CI` is set (vitest's
 * own default), so local runs still open a window.
 *
 * @internal
 */

/**
 * The part of vitest's `WorkspaceProject` this provider uses (vitest 0.34
 * doesn't export the provider types).
 */
interface ProviderContext {
  config: { browser: { headless?: boolean } };
}

/**
 * The part of a webdriverio browser session this provider uses. (webdriverio's
 * own types pull puppeteer's declarations into `tsc`, which fail to check.)
 */
interface Browser {
  sessionId?: string;
  url(url: string): Promise<unknown>;
  deleteSession(): Promise<unknown>;
}

const SUPPORTED_BROWSERS = ["chrome"] as const;

/**
 * Webdriverio browser provider with real headless Chrome.
 *
 * @internal
 */
export default class WebdriverioHeadlessProvider {
  name = "webdriverio-headless";

  private browserName = "chrome";
  private headless = false;
  private cachedBrowser: Browser | null = null;

  getSupportedBrowsers(): readonly string[] {
    return SUPPORTED_BROWSERS;
  }

  initialize(ctx: ProviderContext, options: { browser: string }): void {
    this.browserName = options.browser;
    this.headless = !!ctx.config.browser.headless;
  }

  async openPage(url: string): Promise<void> {
    const browser = await this.openBrowser();
    await browser.url(url);
  }

  catchError(): () => void {
    return () => undefined;
  }

  async close(): Promise<void> {
    if (this.cachedBrowser?.sessionId) {
      await this.cachedBrowser.deleteSession();
    }
    // As the built-in provider does: vitest relies on it to end the run.
    process.exit();
  }

  private async openBrowser(): Promise<Browser> {
    if (this.cachedBrowser) {
      return this.cachedBrowser;
    }
    // Non-literal specifier: keeps webdriverio's types out of `tsc`.
    const webdriverio = "webdriverio";
    const { remote } = (await import(webdriverio)) as {
      remote(options: object): Promise<Browser>;
    };
    this.cachedBrowser = await remote({
      logLevel: "error",
      capabilities: {
        browserName: this.browserName,
        "goog:chromeOptions": {
          args: this.headless ? ["--headless=new"] : [],
        },
      },
    });
    return this.cachedBrowser;
  }
}
