import OpenAI from "openai";
import { zodTextFormat } from "openai/helpers/zod";
import { actionPlanSchema } from "../schemas.js";
import type { ActionPlan, RuntimeConfig } from "../../types/runtime.js";
import { createId } from "../../utils/ids.js";

export class OpenAIPlanner {
  private readonly client: OpenAI;
  private readonly model: string;

  constructor(config: RuntimeConfig) {
    if (!config.ai.openAiApiKey) throw new Error("OPENAI_API_KEY is required for AI planning");
    this.client = new OpenAI({ apiKey: config.ai.openAiApiKey });
    this.model = config.ai.model;
  }

  async plan(intent: string): Promise<ActionPlan> {
    const response = await this.client.responses.parse({
      model: this.model,
      input: [
        { role: "system", content: `You are a TON infrastructure planner. Allowed action types: resolve_dns {domain}, get_account {address}, get_balance {address}, prepare_transfer {to, amountTon, memo?}, prepare_payment_request {recipient, amountTon, memo?}, score_risk {action, amountTon?, recipient?}, emit_event {name, payload}. If target is .ton, add resolve_dns first. Use step refs like $step-resolve-dns.address.` },
        { role: "user", content: intent }
      ],
      text: { format: zodTextFormat(actionPlanSchema, "action_plan") }
    });
    const parsed = response.output_parsed;
    if (!parsed) throw new Error("AI planner returned no parsable plan");
    return { ...parsed, id: parsed.id || createId(), goal: parsed.goal || intent, source: "ai" };
  }
}
