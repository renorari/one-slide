import http from "node:http";
import { bundleSlide } from "./bundle";
import { renderPng, closeBrowser } from "./render";
import { buildShell } from "./shell";
import { MAX_BODY_BYTES, MAX_CONCURRENT_RENDERS, PORT, RATE_LIMIT_PER_MINUTE } from "./config";

const hits = new Map<string, number[]>();
let activeRenders = 0;

function sendJson(res: http.ServerResponse, status: number, body: unknown): void {
  res.statusCode = status;
  res.setHeader("content-type", "application/json");
  res.end(JSON.stringify(body));
}

/** IPごとのスライディングウィンドウ (1分) レート制限 */
function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => t > now - 60_000);
  if (recent.length >= RATE_LIMIT_PER_MINUTE) {
    hits.set(ip, recent);
    return true;
  }
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 10_000) hits.clear();
  return false;
}

function readBody(req: http.IncomingMessage): Promise<string> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    let size = 0;
    let tooLarge = false;
    req.on("data", (chunk: Buffer) => {
      size += chunk.length;
      if (size > MAX_BODY_BYTES) {
        // 残りは読み捨ててコネクションを正常に終わらせる
        if (!tooLarge) {
          tooLarge = true;
          reject(new Error("リクエストが大きすぎます (256KBまで)"));
        }
        return;
      }
      chunks.push(chunk);
    });
    req.on("end", () => {
      if (!tooLarge) resolve(Buffer.concat(chunks).toString("utf-8"));
    });
    req.on("error", reject);
  });
}

const server = http.createServer(async (req, res) => {
  res.setHeader("x-content-type-options", "nosniff");

  if (req.method === "GET" && req.url === "/healthz") {
    return sendJson(res, 200, { ok: true });
  }
  if (req.method !== "POST" || req.url !== "/api/render") {
    return sendJson(res, 404, { error: "not found" });
  }

  const ip =
    req.headers["x-forwarded-for"]?.toString().split(",")[0].trim() ??
    req.socket.remoteAddress ??
    "unknown";
  if (isRateLimited(ip)) {
    return sendJson(res, 429, { error: "レート制限を超えました (30リクエスト/分)" });
  }
  if (activeRenders >= MAX_CONCURRENT_RENDERS) {
    return sendJson(res, 429, { error: "同時レンダリング数の上限に達しています。時間をおいて再試行してください" });
  }

  activeRenders++;
  try {
    const payload = JSON.parse(await readBody(req));
    if (typeof payload?.source !== "string") {
      return sendJson(res, 400, { error: "body は { source: string } 形式のJSONにしてください" });
    }
    const html = buildShell(await bundleSlide(payload.source));
    const png = await renderPng(html);
    res.setHeader("content-type", "image/png");
    res.setHeader("cache-control", "no-store");
    res.end(png);
  } catch (e) {
    sendJson(res, 400, { error: e instanceof Error ? e.message : String(e) });
  } finally {
    activeRenders--;
  }
});

server.listen(PORT, () => {
  console.log(`one-slide render API listening on :${PORT}`);
});

for (const signal of ["SIGINT", "SIGTERM"] as const) {
  process.on(signal, async () => {
    server.close();
    await closeBrowser();
    process.exit(0);
  });
}
