import type { RuntimePolicy, RuntimeConfig } from "../types/runtime.js";
import { TonProviderRouter } from "../ton/provider-router.js";
import { TonConnectPreparer } from "../ton/tonconnect-preparer.js";
import { TonPayPreparer } from "../ton/tonpay.js";
import { RuntimeEventBus } from "./event-bus.js";
import { TonMcpHttpClient } from "../ton/mcp/http-client.js";

export interface RuntimeContext {
  config: RuntimeConfig;
  policy: RuntimePolicy;
  ton: TonProviderRouter;
  tonConnect: TonConnectPreparer;
  tonPay: TonPayPreparer;
  eventBus: RuntimeEventBus;
  mcp?: TonMcpHttpClient;
  memory: Map<string, Record<string, unknown>>;
}

export function createRuntimeContext(config: RuntimeConfig): RuntimeContext {
  return { config, policy: config.policy, ton: new TonProviderRouter(config), tonConnect: new TonConnectPreparer(config), tonPay: new TonPayPreparer(config), eventBus: new RuntimeEventBus(), mcp: config.mcp.enabled ? new TonMcpHttpClient(config) : undefined, memory: new Map() };
}
