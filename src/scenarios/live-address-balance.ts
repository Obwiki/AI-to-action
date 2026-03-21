import type { ActionPlan } from "../types/runtime.js";

export const liveAddressBalanceScenario: ActionPlan = {
  id: 'scenario-live-address-balance',
  goal: 'Get the TON balance for a known mainnet address',
  source: 'manual',
  steps: [
    {
      id: 'step-get-balance',
      type: 'get_balance',
      params: {
        address: 'EQDXZ2c5LnA12Eum-DlguTmfYkMOvNeFCh4rBD0tgmwjcFI-',
      },
    },
  ],
};
