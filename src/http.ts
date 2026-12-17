import express from "express";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import { createEvmMcpServer } from "./server.js";

const PORT = Number(process.env.PORT ?? 3000);
const app = express();

app.use(express.json());

app.get("/health", (_req, res) => {
  res.json({ status: "ok", service: "study-evm-mcp", transport: "streamable-http" });
});

app.post("/mcp", async (req, res) => {
  const server = createEvmMcpServer();
  const transport = new StreamableHTTPServerTransport();

  res.on("close", () => {
    transport.close().catch(console.error);
    server.close().catch(console.error);
  });

  try {
    await server.connect(transport);
    await transport.handleRequest(req, res, req.body);
  } catch (error) {
    console.error("MCP HTTP request error:", error);
    if (!res.headersSent) {
      res.status(500).json({ error: "Internal MCP server error" });
    }
  }
});

app.listen(PORT, () => {
  console.log(`study-evm-mcp HTTP server listening on http://localhost:${PORT}/mcp`);
});