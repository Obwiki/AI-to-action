import type { ActionPlan } from "../types/runtime.js";
import { liveDnsBalanceScenario } from "./live-dns-balance.js";
import { liveAddressBalanceScenario } from "./live-address-balance.js";
import { paymentPrepScenario } from "./payment-prep.js";
import { mcpBalanceScenario } from "./mcp-balance.js";

const scenarios: Record<string, ActionPlan> = {
  'live-address-balance': liveAddressBalanceScenario,
  'live-dns-balance': liveDnsBalanceScenario,
  'payment-prep': paymentPrepScenario,
  'mcp-balance': mcpBalanceScenario,
};

export function getScenario(name: string): ActionPlan {
  const scenario = scenarios[name];
  if (!scenario) throw new Error(`Unknown scenario: ${name}`);
  return scenario;
}

export function listScenarios(): string[] {
  return Object.keys(scenarios);
}
