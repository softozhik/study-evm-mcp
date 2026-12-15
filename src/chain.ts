import "dotenv/config";
import {
  createPublicClient,
  http,
  parseAbi,
  type Address,
  type PublicClient,
} from "viem";
import { sepolia } from "viem/chains";

export const STUDY_TOKEN_ADDRESS: Address =
  "0x209D6d1050D5F400dC020fCeed1E72741015da66";
export const VAULT_ADDRESS: Address =
  "0x4Ede20c6cbeb9Ea5751a3346849559A27d574da2";

export const publicClient: PublicClient = createPublicClient({
  chain: sepolia,
  transport: http(process.env.RPC_URL || undefined),
});

export const erc20Abi = parseAbi([
  "function name() view returns (string)",
  "function symbol() view returns (string)",
  "function decimals() view returns (uint8)",
  "function balanceOf(address owner) view returns (uint256)",
]);

export const vaultAbi = parseAbi([
  "function token() view returns (address)",
  "function deposits(address user) view returns (uint256)",
]);