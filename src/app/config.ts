import "dotenv/config";
import type { RuntimeConfig } from "../types/runtime.js";

function parseBool(value: string | undefined, fallback: boolean): boolean {
  if (value == null) return fallback;
  return value === "true";
}

export function loadConfig(): RuntimeConfig {
  return {
    mode: (process.env.RUNTIME_MODE ?? "live-readonly") as RuntimeConfig["mode"],
    plannerMode: (process.env.PLANNER_MODE ?? "ai") as RuntimeConfig["plannerMode"],
    logLevel: process.env.LOG_LEVEL ?? "info",
    policy: {
      dryRunOnly: parseBool(process.env.DRY_RUN_ONLY, true),
      maxTransferAmount: Number(process.env.MAX_TRANSFER_AMOUNT ?? "25"),
      minTrustScore: Number(process.env.MIN_TRUST_SCORE ?? "60"),
      allowMcpExecution: parseBool(process.env.ENABLE_MCP, false)
    },
    ton: {
      network: (process.env.TON_NETWORK ?? "mainnet") as "mainnet" | "testnet",
      toncenterApiBase: process.env.TONCENTER_API_BASE ?? "https://toncenter.com/api/v3",
      toncenterApiKey: process.env.TONCENTER_API_KEY,
      tonapiBase: process.env.TONAPI_BASE ?? "https://tonapi.io",
      useToncenter: parseBool(process.env.USE_TONCENTER, true)
    },
    mcp: {
      enabled: parseBool(process.env.ENABLE_MCP, false),
      mode: (process.env.TON_MCP_MODE ?? "http") as "http" | "stdio",
      httpUrl: process.env.TON_MCP_HTTP_URL ?? "http://localhost:3000/mcp",
      command: process.env.TON_MCP_COMMAND ?? "npx",
      args: (process.env.TON_MCP_ARGS ?? "-y,@ton/mcp@alpha,--http,3000").split(",")
    },
    app: {
      url: process.env.APP_URL ?? "https://example.com",
      name: process.env.APP_NAME ?? "TON Agent Runtime",
      iconUrl: process.env.APP_ICON_URL ?? "https://example.com/icon.png",
      tonconnectManifestUrl: process.env.TONCONNECT_MANIFEST_URL ?? "https://example.com/tonconnect-manifest.json",
      tonPaySuccessUrl: process.env.TONPAY_SUCCESS_URL,
      tonPayFailUrl: process.env.TONPAY_FAIL_URL
    },
    ai: {
      openAiApiKey: process.env.OPENAI_API_KEY,
      model: process.env.OPENAI_MODEL ?? "gpt-4.1-mini"
    },
    defaults: {
      senderAddress: process.env.DEFAULT_SENDER_ADDRESS,
      recipientAddress: process.env.DEFAULT_RECIPIENT_ADDRESS
    }
  };
}
