import type { ActionPlan, RuntimeEvent, RuntimeConfig, RuntimeResult, StepResult } from "../types/runtime.js";
import { createId } from "../utils/ids.js";
import { nowIso } from "../utils/time.js";
import { validatePlan } from "../core/validation.js";
import { createRuntimeContext } from "./context.js";
import { executeStep } from "./executors.js";

function createEvent(type: string, workflowId: string, stepId?: string, payload: Record<string, unknown> = {}): RuntimeEvent {
  return { id: createId(), type, timestamp: nowIso(), workflowId, stepId, payload };
}

export async function executePlan(config: RuntimeConfig, plan: ActionPlan): Promise<RuntimeResult> {
  const validation = validatePlan(plan, config);
  const ctx = createRuntimeContext(config);
  const workflowId = plan.id;
  ctx.eventBus.emit(createEvent('workflow.started', workflowId, undefined, { stepCount: plan.steps.length }));
  if (!validation.valid) {
    ctx.eventBus.emit(createEvent('workflow.failed', workflowId, undefined, { reason: 'validation_failed' }));
    return { workflowId, status: 'failed', mode: config.mode, plan, validation, steps: [], events: ctx.eventBus.all() };
  }
  const results: StepResult[] = [];
  try {
    for (const step of plan.steps) {
      const startedAt = nowIso();
      ctx.eventBus.emit(createEvent('step.started', workflowId, step.id, { stepType: step.type }));
      const output = await executeStep(ctx, step);
      ctx.memory.set(step.id, output);
      const finishedAt = nowIso();
      const status = output.status === 'skipped' ? 'skipped' : 'executed';
      results.push({ stepId: step.id, status, startedAt, finishedAt, output });
      ctx.eventBus.emit(createEvent(status === 'skipped' ? 'step.skipped' : 'step.executed', workflowId, step.id, { output }));
    }
    const executedSteps = results.filter((step) => step.status === 'executed').length;
    const skippedSteps = results.filter((step) => step.status === 'skipped').length;
    ctx.eventBus.emit(createEvent('workflow.completed', workflowId, undefined, { executedSteps, skippedSteps }));
    return { workflowId, status: 'completed', mode: config.mode, plan, validation, steps: results, events: ctx.eventBus.all() };
  } catch (error) {
    const err = error instanceof Error ? error : new Error(String(error));
    ctx.eventBus.emit(createEvent('workflow.failed', workflowId, undefined, { message: err.message }));
    return { workflowId, status: 'failed', mode: config.mode, plan, validation, steps: results, events: ctx.eventBus.all() };
  }
}
