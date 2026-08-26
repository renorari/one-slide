import type { Plugin } from "vite";
import { randomUUID } from "node:crypto";
import { mkdir, rm, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { captureScreenshot } from "./screenshot";

const PROJECT_ROOT = fileURLToPath(new URL("..", import.meta.url));
const RENDER_DIR = `${PROJECT_ROOT}/.one-slide-render`;

/** テンプレートレンダリング待ちのデータ (id → テンプレート名とprops) */
export const renderStore = new Map<string, { template: string; data: unknown }>();

function sendJson(res: import("node:http").ServerResponse, status: number, body: unknown) {
  res.statusCode = status;
  res.setHeader("content-type", "application/json");
  res.end(JSON.stringify(body));
}

function getPort(server: import("vite").ViteDevServer): number {
  const address = server.httpServer?.address();
  return typeof address === "object" && address ? address.port : 5180;
}

/**
 * レンダリングAPIを Vite dev server に生やすプラグイン。
 * - POST /api/render     { source } → 任意のTSXをレンダリングしてPNG
 *                        { template, data } → テンプレート + JSONデータでPNG
 * - GET  /api/render-data?id=... → プレビュー側 (/render/:id) が使う内部API
 */
export function renderApiPlugin(): Plugin {
  return {
    name: "one-slide-render-api",
    configureServer(server) {
      server.middlewares.use("/api/render-data", (req, res) => {
        const id = new URL(req.url ?? "/", "http://localhost").searchParams.get("id");
        const payload = id ? renderStore.get(id) : undefined;
        if (!payload) return sendJson(res, 404, { error: "not found" });
        sendJson(res, 200, payload);
      });

      server.middlewares.use("/api/render", (req, res) => {
        if (req.method !== "POST") {
          return sendJson(res, 405, { error: "POST only" });
        }
        let body = "";
        req.on("data", (chunk) => (body += chunk));
        req.on("end", async () => {
          const id = randomUUID();
          const port = getPort(server);
          try {
            const payload = JSON.parse(body);

            if (typeof payload?.source === "string") {
              // 動的ソースモード: 任意のTSXを一時ファイルに書き出してレンダリング
              await mkdir(RENDER_DIR, { recursive: true });
              await writeFile(`${RENDER_DIR}/${id}.tsx`, payload.source, "utf-8");
              try {
                const png = await captureScreenshot(`http://localhost:${port}/render-src/${id}`);
                res.setHeader("content-type", "image/png");
                res.end(png);
              } finally {
                rm(`${RENDER_DIR}/${id}.tsx`, { force: true });
              }
              return;
            }

            if (typeof payload?.template === "string" && typeof payload?.data === "object") {
              // テンプレートモード
              renderStore.set(id, payload);
              try {
                const png = await captureScreenshot(`http://localhost:${port}/render/${id}`);
                res.setHeader("content-type", "image/png");
                res.end(png);
              } finally {
                renderStore.delete(id);
              }
              return;
            }

            sendJson(res, 400, { error: "body must be { source: string } or { template: string, data: object }" });
          } catch (e) {
            sendJson(res, 400, { error: String(e) });
          }
        });
      });
    },
  };
}
