import { startServer } from "./server";
import { startMcpServer } from "./mcp";

const command = process.argv[2];

if (command === "dev") {
  const { url } = await startServer();
  console.log(`one-slide preview: ${url}`);
} else if (command === "mcp") {
  await startMcpServer();
} else {
  console.log(`Usage: one-slide <command>

Commands:
  dev   プレビューサーバーを起動する
  mcp   MCP サーバーを起動する (AI クライアントから利用)`);
  process.exit(command ? 1 : 0);
}
