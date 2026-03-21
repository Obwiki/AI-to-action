import { describe, expect, it } from 'vitest';
import { RulePlanner } from '../src/core/planner/rule-planner.js';

describe('RulePlanner', () => {
  it('creates dns + balance plan', () => {
    const planner = new RulePlanner();
    const plan = planner.plan('Resolve foundation.ton and get its TON balance');
    expect(plan.steps.map((step) => step.type)).toEqual(['resolve_dns', 'get_balance']);
  });

  it('creates transfer preparation plan', () => {
    const planner = new RulePlanner();
    const plan = planner.plan('Prepare transfer of 1.5 TON to foundation.ton memo demo');
    expect(plan.steps.some((step) => step.type === 'prepare_transfer')).toBe(true);
  });
});
