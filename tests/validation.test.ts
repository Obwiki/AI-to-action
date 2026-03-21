import { describe, expect, it } from 'vitest';
import { validatePlan } from '../src/core/validation.js';
import type { ActionPlan, RuntimeConfig } from '../src/types/runtime.js';

const config: RuntimeConfig = {
  mode: 'prepare', plannerMode: 'rule', logLevel: 'info',
  policy: { dryRunOnly: true, maxTransferAmount: 5, minTrustScore: 60, allowMcpExecution: false },
  ton: { network: 'mainnet', toncenterApiBase: 'https://toncenter.com/api/v3', tonapiBase: 'https://tonapi.io', useToncenter: true },
  mcp: { enabled: false, mode: 'http', httpUrl: 'http://localhost:3000/mcp', command: 'npx', args: ['-y', '@ton/mcp@alpha', '--http', '3000'] },
  app: { url: 'https://example.com', name: 'TON Agent Runtime', iconUrl: 'https://example.com/icon.png', tonconnectManifestUrl: 'https://example.com/tonconnect-manifest.json' },
  ai: { model: 'gpt-4.1-mini' }, defaults: {}
};

describe('validatePlan', () => {
  it('flags transfer above policy', () => {
    const plan: ActionPlan = { id: 'test', goal: 'Prepare a transfer', source: 'manual', steps: [{ id: 'step1', type: 'prepare_transfer', params: { to: 'foundation.ton', amountTon: '10' } }] };
    const validation = validatePlan(plan, config);
    expect(validation.valid).toBe(false);
    expect(validation.errors.some((e) => e.code === 'AMOUNT_EXCEEDS_POLICY')).toBe(true);
  });
});
