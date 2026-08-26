import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";

const transport = new StdioClientTransport({
  command: "npx",
  args: ["tsx", "src/cli.ts", "mcp"],
  stderr: "inherit",
});
const client = new Client({ name: "one-slide-smoke", version: "0.0.1" });
await client.connect(transport);

const tools = await client.listTools();
console.log(
  "tools:",
  tools.tools.map((t) => t.name).join(", "),
);

const info = await client.callTool({ name: "get_slide_info", arguments: {} });
console.log("get_slide_info:", (info.content as any[])[0].text);

const before = await client.callTool({ name: "get_slide_source", arguments: {} });
const original = (before.content as any[])[0].text as string;

const modified = original.replace("one-slide</h1>", "HMR テスト</h1>");
await client.callTool({ name: "set_slide_source", arguments: { source: modified } });
const after = await client.callTool({ name: "get_slide_source", arguments: {} });
console.log("set_slide_source:", (after.content as any[])[0].text.includes("HMR テスト") ? "反映OK" : "反映NG");

const shot = await client.callTool({ name: "capture_screenshot", arguments: {} });
const image = (shot.content as any[])[0];
console.log(
  "capture_screenshot:",
  image.type,
  image.mimeType,
  `${Math.round((image.data.length * 3) / 4 / 1024)} KiB`,
);
const { writeFile } = await import("node:fs/promises");
await writeFile("smoke-screenshot.png", Buffer.from(image.data, "base64"));

await client.callTool({ name: "set_slide_source", arguments: { source: original } });
console.log("slide.tsx を元に戻しました");

await client.close();
process.exit(0);
