import type { ActionPlan } from "../types/runtime.js";
export const mcpBalanceScenario: ActionPlan = {
  id: 'scenario-mcp-balance',
  goal: 'Resolve foundation.ton and get balance through MCP',
  source: 'manual',
  steps: [
    { id: 'step-resolve-dns', type: 'resolve_dns', params: { domain: 'foundation.ton' } },
    { id: 'step-get-balance', type: 'get_balance', params: { address: '$step-resolve-dns.address' }, dependsOn: ['step-resolve-dns'] }
  ]
};
