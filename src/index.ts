import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { createEvmMcpServer } from "./server.js";

async function main() {
  const server = createEvmMcpServer();
  const transport = new StdioServerTransport();
  await server.connect(transport);
  // IMPORTANT: Use console.error for logs in stdio MCP servers (never console.log!)
  console.error("study-evm-mcp server running on stdio");
}

main().catch((error) => {
  console.error("Fatal MCP server error:", error);
  process.exit(1);
});
