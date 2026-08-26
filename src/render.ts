import { chromium, type Browser } from "playwright";
import { SLIDE_WIDTH, SLIDE_HEIGHT, RENDER_TIMEOUT_MS } from "./config";

/** 実在しないオリジン。ドキュメントはrouteでメモリから供給する */
const RENDER_URL = "https://slide.internal/";

let browser: Browser | null = null;

async function getBrowser(): Promise<Browser> {
  if (!browser?.isConnected()) {
    browser = await chromium.launch({ args: ["--disable-dev-shm-usage"] });
  }
  return browser;
}

/**
 * HTMLをヘッドレスChromiumで描画し、#slide-canvas を PNG として返す。
 * セキュリティ:
 * - リクエストごとに新しい BrowserContext を作り、終了時に破棄する
 * - ドキュメントはメモリから供給し、それ以外のリクエストはすべて abort する
 *   (外部通信・ローカルネットワークへのSSRF・外部フォント/画像の読み込みをすべて防ぐ)
 */
export async function renderPng(html: string): Promise<Buffer> {
  const b = await getBrowser();
  const context = await b.newContext({
    viewport: { width: SLIDE_WIDTH, height: SLIDE_HEIGHT },
    serviceWorkers: "block",
  });
  try {
    await context.route("**/*", (route) => {
      const request = route.request();
      if (request.isNavigationRequest() && request.url() === RENDER_URL) {
        return route.fulfill({ contentType: "text/html; charset=utf-8", body: html });
      }
      return route.abort();
    });

    const page = await context.newPage();
    await page.goto(RENDER_URL, { timeout: RENDER_TIMEOUT_MS });
    await page.waitForFunction(() => (window as any).__done === true, undefined, {
      timeout: RENDER_TIMEOUT_MS,
    });

    const error = await page.evaluate(() => (window as any).__error ?? null);
    if (error) throw new Error(String(error));

    return await page.locator("#slide-canvas").screenshot({ type: "png", timeout: RENDER_TIMEOUT_MS });
  } finally {
    await context.close();
  }
}

export async function closeBrowser(): Promise<void> {
  await browser?.close();
  browser = null;
}
