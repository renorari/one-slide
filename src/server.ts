import { fileURLToPath } from "node:url";
import { createServer, type ViteDevServer } from "vite";
import react from "@vitejs/plugin-react";
import { renderApiPlugin } from "./api";

export const BASE_PORT = 5180;
const PROJECT_ROOT = fileURLToPath(new URL("..", import.meta.url));

export interface RunningServer {
  url: string;
  port: number;
}

/** 指定ポートで one-slide のプレビューが既に動いているか確認する */
async function isOneSlideRunning(port: number): Promise<boolean> {
  try {
    const res = await fetch(`http://localhost:${port}/`, {
      signal: AbortSignal.timeout(1500),
    });
    return (await res.text()).includes("<title>one-slide</title>");
  } catch {
    return false;
  }
}

/** Vite dev server を起動する。BASE_PORT が埋まっていれば自動でインクリメントされる */
export async function startServer(): Promise<RunningServer & { server: ViteDevServer }> {
  const server = await createServer({
    configFile: false,
    root: PROJECT_ROOT,
    plugins: [react(), renderApiPlugin()],
    server: { port: BASE_PORT, strictPort: false },
    logLevel: "info",
  });
  await server.listen();

  const address = server.httpServer?.address();
  const port =
    typeof address === "object" && address !== null ? address.port : BASE_PORT;
  return { server, port, url: `http://localhost:${port}` };
}

/** 既に起動していればそれを使い、なければ新規に起動する */
export async function ensureServer(): Promise<RunningServer> {
  if (await isOneSlideRunning(BASE_PORT)) {
    return { port: BASE_PORT, url: `http://localhost:${BASE_PORT}` };
  }
  return startServer();
}
