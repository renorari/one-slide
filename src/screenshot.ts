import { chromium, type Browser } from "playwright";
import { SLIDE_WIDTH, SLIDE_HEIGHT } from "./constants";

let browser: Browser | null = null;

/** プレビューの #slide-canvas を 1920x1080 の PNG として撮影する */
export async function captureScreenshot(url: string): Promise<Buffer> {
  browser ??= await chromium.launch();
  const page = await browser.newPage({
    viewport: { width: SLIDE_WIDTH, height: SLIDE_HEIGHT },
  });
  try {
    await page.goto(url, { waitUntil: "networkidle" });
    const error = page.locator("#slide-error");
    if ((await error.count()) > 0) throw new Error(await error.innerText());
    const canvas = page.locator("#slide-canvas");
    await canvas.waitFor();
    return await canvas.screenshot({ type: "png" });
  } finally {
    await page.close();
  }
}

export async function closeBrowser(): Promise<void> {
  await browser?.close();
  browser = null;
}
