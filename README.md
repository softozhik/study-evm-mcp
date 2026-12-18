# StudyToken & TokenVault EVM MCP Server

A **Model Context Protocol (MCP)** server built with **TypeScript**, **@modelcontextprotocol/sdk**, **viem**, and **Zod** that connects AI agents (VS Code Copilot, Claude, Cursor) to **Ethereum Sepolia** smart contracts.

Supports both **local `stdio`** execution and **stateless `Streamable HTTP`** transport (ready for cloud deployment and pay-per-call `x402` monetization).

Related ecosystem repositories:
- Smart contracts (Foundry): [softozhik/solidity-foundry](https://github.com/softozhik/solidity-foundry)
- Telegram monitor & DeFi scripts: [softozhik/study-viem-bot](https://github.com/softozhik/study-viem-bot)
- Blockchain indexer (Ponder): [softozhik/study-ponder-indexer](https://github.com/softozhik/study-ponder-indexer)

![MCP Inspector Demo](docs/inspector-demo.png)

## Features

- **Dual MCP Transport:**
  - `stdio` (`src/index.ts`) for local AI clients (VS Code Agent mode, Claude Desktop, Cursor), with clean `stderr`-only logging.
  - Stateless `Streamable HTTP` (`src/http.ts` via Express) at `POST /mcp` + `GET /health`, instantiating isolated server/transport pairs per request.
- **Strict Input Validation (`Zod` + `viem`):** Validates EVM addresses with `isAddress` and normalizes checksums via `getAddress`, returning structured MCP `isError: true` responses without crashing the server.
- **RPC Optimization:** Uses `viem` `multicall` to batch ERC-20 metadata (`name`, `symbol`, `decimals`, `balanceOf`) and `TokenVault` reads in a single RPC call.

## Available MCP Tools

| Tool | Parameters | Description |
| --- | --- | --- |
| `get_eth_balance` | `address: string` | Fetch native Sepolia ETH balance |
| `get_token_balance` | `wallet: string`, `tokenAddress?: string` | Fetch ERC-20 balance via `multicall` (defaults to `StudyToken`) |
| `get_vault_position` | `wallet: string` | Check deposited `STUDY` balance inside `TokenVault` |

## Target Contracts (Ethereum Sepolia)

- **StudyToken (ERC-20):** `0x209D6d1050D5F400dC020fCeed1E72741015da66`
- **TokenVault:** `0x4Ede20c6cbeb9Ea5751a3346849559A27d574da2`

## Project Structure

```text
src/
├── chain.ts   # viem PublicClient (Sepolia) & human-readable ABIs
├── server.ts  # McpServer factory & Zod-validated EVM tool registrations
├── index.ts   # Local stdio transport entry point
└── http.ts    # Express Streamable HTTP transport entry point (/mcp, /health)
```

## Quick Start

1. **Install dependencies (Node.js >= 20):**
   ```bash
   npm install
   ```

2. **Optional environment configuration:**
   ```bash
   cp .env.example .env
   ```
   Set `RPC_URL` (custom Sepolia RPC) or `PORT` (defaults to `3000` for HTTP mode).

3. **Typecheck & build:**
   ```bash
   npm run check
   npm run build
   ```

4. **Test with MCP Inspector (`stdio` mode):**
   ```bash
   npm run inspector
   ```

5. **Run in HTTP mode (`Streamable HTTP`):**
   ```bash
   npm run dev:http
   ```
   Then connect MCP Inspector (`npx @modelcontextprotocol/inspector`) using **Streamable HTTP** to `http://localhost:3000/mcp`.

6. **Connect to VS Code Copilot Agent (`.vscode/mcp.json`):**
   ```json
   {
     "servers": {
       "study-evm-mcp": {
         "type": "stdio",
         "command": "node",
         "args": ["/absolute/path/to/study-evm-mcp/dist/index.js"]
       }
     },
     "inputs": []
   }
   ```