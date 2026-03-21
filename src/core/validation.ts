import type { ActionPlan, RuntimeConfig, ValidationResult } from "../types/runtime.js";
import { actionPlanSchema } from "./schemas.js";
import { isLikelyTonAddress, isTonDomain } from "../utils/ton.js";

export function validatePlan(plan: ActionPlan, config: RuntimeConfig): ValidationResult {
  const errors: ValidationResult["errors"] = [];
  const warnings: ValidationResult["warnings"] = [];
  const schema = actionPlanSchema.safeParse(plan);
  if (!schema.success) {
    for (const issue of schema.error.issues) errors.push({ code: "SCHEMA_ERROR", message: `${issue.path.join(".")}: ${issue.message}` });
    return { valid: false, errors, warnings };
  }

  const ids = new Set(plan.steps.map((s) => s.id));
  for (const step of plan.steps) {
    for (const dep of step.dependsOn ?? []) if (!ids.has(dep)) errors.push({ code: "MISSING_DEPENDENCY", message: `Missing dependency ${dep}`, stepId: step.id });
    for (const value of Object.values(step.params)) {
      if (typeof value !== "string" || value.startsWith("$")) continue;
      if (step.type === "resolve_dns" && !isTonDomain(value)) errors.push({ code: "INVALID_DOMAIN", message: `Expected TON domain, got ${value}`, stepId: step.id });
      if ((step.type === "get_balance" || step.type === "get_account") && !isLikelyTonAddress(value) && !isTonDomain(value)) warnings.push({ code: "SUSPECT_TARGET", message: `Value ${value} is not a TON address/domain`, stepId: step.id });
    }
    if (step.type === "prepare_transfer" || step.type === "prepare_payment_request") {
      const amount = Number(step.params.amountTon);
      if (!Number.isFinite(amount) || amount <= 0) errors.push({ code: "INVALID_AMOUNT", message: "Amount must be > 0", stepId: step.id });
      if (amount > config.policy.maxTransferAmount) errors.push({ code: "AMOUNT_EXCEEDS_POLICY", message: `Amount exceeds policy max=${config.policy.maxTransferAmount}`, stepId: step.id });
    }
  }
  return { valid: errors.length === 0, errors, warnings };
}
