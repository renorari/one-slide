import { writeFile } from "node:fs/promises";
import { ensureServer } from "../src/server";
import { captureScreenshot, closeBrowser } from "../src/screenshot";

const out = process.argv[2] ?? "screenshot.png";
const { url } = await ensureServer();
await writeFile(out, await captureScreenshot(url));
console.log(`saved: ${out} (from ${url})`);
await closeBrowser();
process.exit(0);
