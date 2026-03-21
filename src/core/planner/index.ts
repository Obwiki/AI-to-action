import type { ActionPlan, RuntimeConfig } from "../../types/runtime.js";
import { OpenAIPlanner } from "./openai-planner.js";
import { RulePlanner } from "./rule-planner.js";

export class PlannerService {
  private readonly rulePlanner = new RulePlanner();
  constructor(private readonly config: RuntimeConfig) {}
  async plan(intent: string): Promise<ActionPlan> {
    if (this.config.plannerMode === "rule") return this.rulePlanner.plan(intent);
    if (this.config.ai.openAiApiKey) {
      try { return await new OpenAIPlanner(this.config).plan(intent); }
      catch { return this.rulePlanner.plan(intent); }
    }
    return this.rulePlanner.plan(intent);
  }
}
