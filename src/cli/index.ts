import { loadConfig } from "../app/config.js";
import { PlannerService } from "../core/planner/index.js";
import { executePlan } from "../runtime/runtime.js";
import { formatResult } from "./format.js";
import { getScenario, listScenarios } from "../scenarios/index.js";
import { validatePlan } from "../core/validation.js";
import type { RuntimeMode } from "../types/runtime.js";
import { cac } from "cac";

type RunOptions = {
  intent?: string;
  mode?: RuntimeMode;
};

type ScenarioOptions = {
  mode?: RuntimeMode;
};

const cli = cac("ton-agent-runtime");

cli
  .command("run", "Plan and execute a natural-language TON intent")
  .option("--intent <intent>", "Natural language intent")
  .option("--mode <mode>", "Runtime mode override")
  .action(async (options: RunOptions) => {
    const config = loadConfig();
    if (options.mode) config.mode = options.mode;
    if (!options.intent) throw new Error("--intent is required");
    const planner = new PlannerService(config);
    const plan = await planner.plan(options.intent);
    const result = await executePlan(config, plan);
    console.log(formatResult(result));
  });

cli
  .command("scenario <name>", "Run a predefined scenario")
  .option("--mode <mode>", "Runtime mode override")
  .action(async (name: string, options: ScenarioOptions) => {
    const config = loadConfig();
    if (options.mode) config.mode = options.mode;
    const result = await executePlan(config, getScenario(name));
    console.log(formatResult(result));
  });

cli
  .command("validate", "Plan intent and validate without execution")
  .option("--intent <intent>", "Natural language intent")
  .action(async (options: RunOptions) => {
    const config = loadConfig();
    if (!options.intent) throw new Error("--intent is required");
    const planner = new PlannerService(config);
    const plan = await planner.plan(options.intent);
    console.log(JSON.stringify(validatePlan(plan, config), null, 2));
  });

cli.command("scenarios", "List scenarios").action(() => {
  console.log(listScenarios().join("\n"));
});

cli.help();
cli.parse();
