import { z } from "zod";

export const workflowStepSchema = z.object({
  id: z.string().min(1),
  type: z.enum(["resolve_dns", "get_account", "get_balance", "prepare_transfer", "prepare_payment_request", "score_risk", "emit_event"]),
  params: z.record(z.unknown()),
  dependsOn: z.array(z.string()).optional(),
  condition: z.string().optional()
});

export const actionPlanSchema = z.object({
  id: z.string().min(1),
  goal: z.string().min(1),
  source: z.enum(["ai", "rule", "manual"]),
  steps: z.array(workflowStepSchema).min(1)
});
