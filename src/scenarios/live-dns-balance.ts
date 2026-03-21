import type { ActionPlan } from "../types/runtime.js";

export const liveDnsBalanceScenario: ActionPlan = {
  id: 'scenario-live-dns-balance',
  goal: 'Resolve foundation.ton and get its TON balance if a wallet record exists',
  source: 'manual',
  steps: [
    { id: 'step-resolve-dns', type: 'resolve_dns', params: { domain: 'foundation.ton' } },
    { id: 'step-get-balance', type: 'get_balance', params: { address: '$step-resolve-dns.address' }, dependsOn: ['step-resolve-dns'] },
  ],
};
