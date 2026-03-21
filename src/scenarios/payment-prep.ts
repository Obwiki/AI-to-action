import type { ActionPlan } from "../types/runtime.js";
export const paymentPrepScenario: ActionPlan = {
  id: 'scenario-payment-prep',
  goal: 'Prepare a TON transfer and TON Pay request',
  source: 'manual',
  steps: [
    { id: 'step-resolve-dns', type: 'resolve_dns', params: { domain: 'foundation.ton' } },
    { id: 'step-score-risk', type: 'score_risk', params: { action: 'prepare_transfer', amountTon: '1.5', recipient: '$step-resolve-dns.address' }, dependsOn: ['step-resolve-dns'] },
    { id: 'step-prepare-transfer', type: 'prepare_transfer', params: { to: '$step-resolve-dns.address', amountTon: '1.5', memo: 'TON Agent Runtime demo' }, dependsOn: ['step-resolve-dns', 'step-score-risk'] },
    { id: 'step-payment-request', type: 'prepare_payment_request', params: { recipient: '$step-resolve-dns.address', amountTon: '1.5', memo: 'TON Agent Runtime payment request' }, dependsOn: ['step-resolve-dns'] }
  ]
};
