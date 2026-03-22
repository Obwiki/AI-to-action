import { z } from "zod";

/**
 * Runtime schema
 * Используется рантаймом после нормализации.
 */
export const workflowStepSchema = z.object({
  id: z.string().min(1),
  type: z.enum([
    "resolve_dns",
    "get_account",
    "get_balance",
    "prepare_transfer",
    "prepare_payment_request",
    "score_risk",
    "emit_event"
  ]),
  params: z.record(z.unknown()),
  dependsOn: z.array(z.string()).default([]),
  condition: z.string().optional()
});

export const actionPlanSchema = z.object({
  id: z.string().min(1),
  goal: z.string().min(1),
  source: z.enum(["ai", "rule", "manual"]),
  steps: z.array(workflowStepSchema).min(1)
});

/**
 * AI Structured Outputs schemas
 * Без optional(), без z.record(z.unknown()).
 */

const aiResolveDnsStepSchema = z.object({
  id: z.string().min(1),
  type: z.literal("resolve_dns"),
  params: z.object({
    domain: z.string().min(1)
  }),
  dependsOn: z.array(z.string()),
  condition: z.string().nullable()
});

const aiGetAccountStepSchema = z.object({
  id: z.string().min(1),
  type: z.literal("get_account"),
  params: z.object({
    address: z.string().min(1)
  }),
  dependsOn: z.array(z.string()),
  condition: z.string().nullable()
});

const aiGetBalanceStepSchema = z.object({
  id: z.string().min(1),
  type: z.literal("get_balance"),
  params: z.object({
    address: z.string().min(1)
  }),
  dependsOn: z.array(z.string()),
  condition: z.string().nullable()
});

const aiPrepareTransferStepSchema = z.object({
  id: z.string().min(1),
  type: z.literal("prepare_transfer"),
  params: z.object({
    to: z.string().min(1),
    amountTon: z.string().min(1),
    memo: z.string().nullable()
  }),
  dependsOn: z.array(z.string()),
  condition: z.string().nullable()
});

const aiPreparePaymentRequestStepSchema = z.object({
  id: z.string().min(1),
  type: z.literal("prepare_payment_request"),
  params: z.object({
    recipient: z.string().min(1),
    amountTon: z.string().min(1),
    memo: z.string().nullable()
  }),
  dependsOn: z.array(z.string()),
  condition: z.string().nullable()
});

const aiScoreRiskStepSchema = z.object({
  id: z.string().min(1),
  type: z.literal("score_risk"),
  params: z.object({
    action: z.string().min(1),
    amountTon: z.string().nullable(),
    recipient: z.string().nullable()
  }),
  dependsOn: z.array(z.string()),
  condition: z.string().nullable()
});

const aiEmitEventStepSchema = z.object({
  id: z.string().min(1),
  type: z.literal("emit_event"),
  params: z.object({
    name: z.string().min(1),
    payloadJson: z.string().min(1)
  }),
  dependsOn: z.array(z.string()),
  condition: z.string().nullable()
});

export const aiWorkflowStepSchema = z.discriminatedUnion("type", [
  aiResolveDnsStepSchema,
  aiGetAccountStepSchema,
  aiGetBalanceStepSchema,
  aiPrepareTransferStepSchema,
  aiPreparePaymentRequestStepSchema,
  aiScoreRiskStepSchema,
  aiEmitEventStepSchema
]);

export const aiActionPlanSchema = z.object({
  id: z.string().min(1),
  goal: z.string().min(1),
  source: z.literal("ai"),
  steps: z.array(aiWorkflowStepSchema).min(1)
});