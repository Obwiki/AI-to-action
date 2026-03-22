import OpenAI from "openai";
import { zodTextFormat } from "openai/helpers/zod";
import { aiActionPlanSchema, actionPlanSchema } from "../schemas.js";
import type { ActionPlan, WorkflowStep, RuntimeConfig } from "../../types/runtime.js";
import { createId } from "../../utils/ids.js";

function normalizeStep(step: (typeof aiActionPlanSchema._type)["steps"][number]): WorkflowStep {
  switch (step.type) {
    case "resolve_dns":
      return {
        id: step.id,
        type: step.type,
        params: {
          domain: step.params.domain
        },
        dependsOn: step.dependsOn,
        condition: step.condition ?? undefined
      };

    case "get_account":
      return {
        id: step.id,
        type: step.type,
        params: {
          address: step.params.address
        },
        dependsOn: step.dependsOn,
        condition: step.condition ?? undefined
      };

    case "get_balance":
      return {
        id: step.id,
        type: step.type,
        params: {
          address: step.params.address
        },
        dependsOn: step.dependsOn,
        condition: step.condition ?? undefined
      };

    case "prepare_transfer":
      return {
        id: step.id,
        type: step.type,
        params: {
          to: step.params.to,
          amountTon: step.params.amountTon,
          ...(step.params.memo ? { memo: step.params.memo } : {})
        },
        dependsOn: step.dependsOn,
        condition: step.condition ?? undefined
      };

    case "prepare_payment_request":
      return {
        id: step.id,
        type: step.type,
        params: {
          recipient: step.params.recipient,
          amountTon: step.params.amountTon,
          ...(step.params.memo ? { memo: step.params.memo } : {})
        },
        dependsOn: step.dependsOn,
        condition: step.condition ?? undefined
      };

    case "score_risk":
      return {
        id: step.id,
        type: step.type,
        params: {
          action: step.params.action,
          ...(step.params.amountTon ? { amountTon: step.params.amountTon } : {}),
          ...(step.params.recipient ? { recipient: step.params.recipient } : {})
        },
        dependsOn: step.dependsOn,
        condition: step.condition ?? undefined
      };

    case "emit_event":
      return {
        id: step.id,
        type: step.type,
        params: {
          name: step.params.name,
          payload: JSON.parse(step.params.payloadJson)
        },
        dependsOn: step.dependsOn,
        condition: step.condition ?? undefined
      };
  }
}

export class OpenAIPlanner {
  private readonly client: OpenAI;
  private readonly model: string;

  constructor(config: RuntimeConfig) {
    if (!config.ai.openAiApiKey) {
      throw new Error("OPENAI_API_KEY is required for AI planning");
    }

    this.client = new OpenAI({ apiKey: config.ai.openAiApiKey });
    this.model = config.ai.model;
  }

  async plan(intent: string): Promise<ActionPlan> {
    const response = await this.client.responses.parse({
      model: this.model,
      input: [
        {
          role: "system",
          content: `
You are a TON infrastructure planner.

Return a strict JSON action plan for TON agent runtime.

Allowed action types:
- resolve_dns
- get_account
- get_balance
- prepare_transfer
- prepare_payment_request
- score_risk
- emit_event

Rules:
- Always return source = "ai".
- Always return a non-empty id string.
- Always return a non-empty goal string.
- Every step must include:
  - id
  - type
  - params
  - dependsOn (use [] if none)
  - condition (use null if none)
- If target is a .ton domain, add resolve_dns first.
- Use references like "$step-resolve-dns.address" when needed.
- For emit_event.params.payloadJson, return a valid JSON string.
- Return only structured data, no explanations.
          `.trim()
        },
        {
          role: "user",
          content: intent
        }
      ],
      text: {
        format: zodTextFormat(aiActionPlanSchema, "action_plan")
      }
    });

    const parsed = response.output_parsed;

    if (!parsed) {
      throw new Error("AI planner returned no parsable plan");
    }

    const normalized: ActionPlan = {
      id: parsed.id || createId(),
      goal: parsed.goal || intent,
      source: "ai",
      steps: parsed.steps.map(normalizeStep)
    };

    return actionPlanSchema.parse(normalized);
  }
}