import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { formatEther, formatUnits, getAddress, isAddress } from "viem";
import {
  erc20Abi,
  publicClient,
  STUDY_TOKEN_ADDRESS,
  VAULT_ADDRESS,
  vaultAbi,
} from "./chain.js";

const server = new McpServer({
  name: "study-evm-mcp",
  version: "1.0.0",
});

// Tool 1: Get native Sepolia ETH balance
server.registerTool(
  "get_eth_balance",
  {
    title: "Get Sepolia ETH Balance",
    description: "Get the native ETH balance of an EVM address on Ethereum Sepolia.",
    inputSchema: {
      address: z.string().describe("EVM wallet address (0x...)"),
    },
  },
  async ({ address }) => {
    if (!isAddress(address)) {
      return {
        isError: true,
        content: [{ type: "text", text: `Invalid EVM address: ${address}` }],
      };
    }

    const normalized = getAddress(address);
    const balance = await publicClient.getBalance({ address: normalized });

    return {
      content: [
        {
          type: "text",
          text: `Address: ${normalized}\nNetwork: Ethereum Sepolia\nETH Balance: ${formatEther(balance)} ETH`,
        },
      ],
    };
  },
);

// Tool 2: Get ERC-20 token balance (defaults to StudyToken)
server.registerTool(
  "get_token_balance",
  {
    title: "Get ERC-20 Token Balance",
    description:
      "Get the ERC-20 token balance for a wallet on Ethereum Sepolia. Defaults to StudyToken (STUDY) if tokenAddress is omitted.",
    inputSchema: {
      wallet: z.string().describe("EVM wallet address (0x...)"),
      tokenAddress: z
        .string()
        .optional()
        .describe("Optional ERC-20 contract address (defaults to StudyToken)"),
    },
  },
  async ({ wallet, tokenAddress }) => {
    if (!isAddress(wallet)) {
      return {
        isError: true,
        content: [{ type: "text", text: `Invalid wallet address: ${wallet}` }],
      };
    }

    const tokenAddr = tokenAddress ?? STUDY_TOKEN_ADDRESS;
    if (!isAddress(tokenAddr)) {
      return {
        isError: true,
        content: [{ type: "text", text: `Invalid token address: ${tokenAddr}` }],
      };
    }

    const normalizedWallet = getAddress(wallet);
    const normalizedToken = getAddress(tokenAddr);

    const [name, symbol, decimals, balance] = await publicClient.multicall({
      allowFailure: false,
      contracts: [
        { address: normalizedToken, abi: erc20Abi, functionName: "name" },
        { address: normalizedToken, abi: erc20Abi, functionName: "symbol" },
        { address: normalizedToken, abi: erc20Abi, functionName: "decimals" },
        {
          address: normalizedToken,
          abi: erc20Abi,
          functionName: "balanceOf",
          args: [normalizedWallet],
        },
      ],
    });

    return {
      content: [
        {
          type: "text",
          text:
            `Wallet: ${normalizedWallet}\n` +
            `Token: ${name} (${symbol}) [${normalizedToken}]\n` +
            `Balance: ${formatUnits(balance, decimals)} ${symbol}`,
        },
      ],
    };
  },
);

// Tool 3: Get vault position for a wallet
server.registerTool(
  "get_vault_position",
  {
    title: "Get Vault Position",
    description:
      "Get the vault position for a wallet on Ethereum Sepolia. Returns the amount of StudyToken (STUDY) deposited in the vault.",
    inputSchema: {
      wallet: z.string().describe("EVM wallet address (0x...)"),
    },
  },
  async ({ wallet }) => {
    if (!isAddress(wallet)) {
      return {
        isError: true,
        content: [{ type: "text", text: `Invalid wallet address: ${wallet}` }],
      };
    }

    const normalizedWallet = getAddress(wallet);

    const [vaultToken, depositBalance] = await publicClient.multicall({
      allowFailure: false,
      contracts: [
        { address: VAULT_ADDRESS, abi: vaultAbi, functionName: "token" },
        {
          address: VAULT_ADDRESS,
          abi: vaultAbi,
          functionName: "deposits",
          args: [normalizedWallet],
        },
      ],
    });

    const decimals = 18; // Assuming StudyToken has 18 decimals

    return {
      content: [
        {
          type: "text",
          text:
            `Wallet: ${normalizedWallet}\n` +
            `Vault Token: ${vaultToken} (StudyToken)\n` +
            `Deposited Balance: ${formatUnits(depositBalance, decimals)} STUDY`,
        },
      ],
    };
  },
); 

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  // IMPORTANT: Use console.error for logs in stdio MCP servers (never console.log!)
  console.error("study-evm-mcp server running on stdio");
}

main().catch((error) => {
  console.error("Fatal MCP server error:", error);
  process.exit(1);
});