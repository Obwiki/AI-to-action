import type { ActionPlan, RuntimeConfig } from "../../types/runtime.js";
import { OpenAIPlanner } from "./openai-planner.js";
import { RulePlanner } from "./rule-planner.js";

export class PlannerService {
  private readonly rulePlanner = new RulePlanner();

  constructor(private readonly config: RuntimeConfig) {}

  async plan(intent: string): Promise<ActionPlan> {
    if (this.config.plannerMode === "rule") {
      console.log("[planner] Using rule planner because PLANNER_MODE=rule");
      return this.rulePlanner.plan(intent);
    }

    if (this.config.ai.openAiApiKey) {
      try {
        console.log("[planner] Using OpenAI planner");
        return await new OpenAIPlanner(this.config).plan(intent);
      } catch (error) {
        console.error("[planner] OpenAI planner failed, falling back to rule planner");
        console.error(error);
        return this.rulePlanner.plan(intent);
      }
    }

    console.log("[planner] No OPENAI_API_KEY found, using rule planner");
    return this.rulePlanner.plan(intent);
  }
}