import { readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { SLIDE_WIDTH, SLIDE_HEIGHT } from "./constants";
import { ensureServer } from "./server";
import { captureScreenshot, closeBrowser } from "./screenshot";

const SLIDE_PATH = fileURLToPath(new URL("../slide.tsx", import.meta.url));

export async function startMcpServer(): Promise<void> {
  const { url } = await ensureServer();

  const server = new McpServer({ name: "one-slide", version: "1.0.0" });

  server.registerTool(
    "get_slide_info",
    {
      title: "Get slide info",
      description: "スライドのキャンバスサイズとプレビューURLを返す",
      inputSchema: {},
    },
    async () => ({
      content: [
        {
          type: "text",
          text: JSON.stringify(
            { width: SLIDE_WIDTH, height: SLIDE_HEIGHT, previewUrl: url, slidePath: SLIDE_PATH },
            null,
            2,
          ),
        },
      ],
    }),
  );

  server.registerTool(
    "get_slide_source",
    {
      title: "Get slide source",
      description: "スライド本体 (slide.tsx) のソースコードを返す",
      inputSchema: {},
    },
    async () => ({
      content: [{ type: "text", text: await readFile(SLIDE_PATH, "utf-8") }],
    }),
  );

  server.registerTool(
    "set_slide_source",
    {
      title: "Set slide source",
      description:
        "スライド本体 (slide.tsx) を丸ごと書き換える。default export の React コンポーネントを定義すること。HMR で即座にプレビューへ反映される",
      inputSchema: { source: z.string().describe("slide.tsx の新しいソースコード全体") },
    },
    async ({ source }) => {
      await writeFile(SLIDE_PATH, source, "utf-8");
      return { content: [{ type: "text", text: "slide.tsx を更新しました" }] };
    },
  );

  server.registerTool(
    "capture_screenshot",
    {
      title: "Capture screenshot",
      description:
        "現在のスライドを 1920x1080 の PNG 画像として撮影して返す。見た目の確認に使う",
      inputSchema: {},
    },
    async () => {
      const png = await captureScreenshot(url);
      return {
        content: [{ type: "image", data: png.toString("base64"), mimeType: "image/png" }],
      };
    },
  );

  const transport = new StdioServerTransport();
  await server.connect(transport);

  process.on("SIGINT", async () => {
    await closeBrowser();
    process.exit(0);
  });
}
