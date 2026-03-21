import { createId } from "../../utils/ids.js";
import type { ActionPlan, WorkflowStep } from "../../types/runtime.js";
import { isTonDomain, isLikelyTonAddress } from "../../utils/ton.js";

function normalizeWhitespace(input: string): string { return input.replace(/\s+/g, " ").trim(); }
function extractAmount(input: string): string | undefined { return input.match(/(\d+(?:\.\d+)?)\s*TON/i)?.[1]; }
function extractMemo(input: string): string | undefined { return input.match(/memo\s+(.+)$/i)?.[1]?.trim(); }
function extractTarget(input: string): string | undefined {
  return input.split(/\s+/).find((item) => isTonDomain(item) || isLikelyTonAddress(item));
}

export class RulePlanner {
  plan(intent: string): ActionPlan {
    const normalized = normalizeWhitespace(intent);
    const lower = normalized.toLowerCase();
    const steps: WorkflowStep[] = [];

    if (lower.includes("resolve") && lower.includes(".ton")) {
      const domain = extractTarget(normalized);
      if (!domain) throw new Error("No TON domain found");
      steps.push({ id: "step-resolve-dns", type: "resolve_dns", params: { domain } });
      if (lower.includes("balance")) {
        steps.push({ id: "step-get-balance", type: "get_balance", params: { address: "$step-resolve-dns.address" }, dependsOn: ["step-resolve-dns"] });
      }
    } else if (lower.includes("balance")) {
      const target = extractTarget(normalized);
      if (!target) throw new Error("No TON target found for balance query");
      if (isTonDomain(target)) {
        steps.push({ id: "step-resolve-dns", type: "resolve_dns", params: { domain: target } });
        steps.push({ id: "step-get-balance", type: "get_balance", params: { address: "$step-resolve-dns.address" }, dependsOn: ["step-resolve-dns"] });
      } else {
        steps.push({ id: "step-get-balance", type: "get_balance", params: { address: target } });
      }
    }

    if (lower.includes("transfer") || lower.includes("send ")) {
      const amount = extractAmount(normalized);
      const target = extractTarget(normalized);
      const memo = extractMemo(normalized) ?? "AI agent prepared transfer";
      if (!amount || !target) throw new Error("Could not extract transfer details");
      let targetRef = target;
      if (isTonDomain(target)) {
        if (!steps.some((s) => s.id === "step-resolve-dns")) steps.push({ id: "step-resolve-dns", type: "resolve_dns", params: { domain: target } });
        targetRef = "$step-resolve-dns.address";
      }
      steps.push({ id: "step-prepare-transfer", type: "prepare_transfer", params: { to: targetRef, amountTon: amount, memo }, dependsOn: steps.some((s) => s.id === "step-resolve-dns") ? ["step-resolve-dns"] : undefined });
    }

    if (lower.includes("payment request") || lower.includes("payment link")) {
      const amount = extractAmount(normalized);
      const target = extractTarget(normalized);
      const memo = extractMemo(normalized) ?? "AI agent payment request";
      if (!amount || !target) throw new Error("Could not extract payment request details");
      let targetRef = target;
      if (isTonDomain(target)) {
        if (!steps.some((s) => s.id === "step-resolve-dns")) steps.push({ id: "step-resolve-dns", type: "resolve_dns", params: { domain: target } });
        targetRef = "$step-resolve-dns.address";
      }
      steps.push({ id: "step-prepare-payment-request", type: "prepare_payment_request", params: { recipient: targetRef, amountTon: amount, memo }, dependsOn: steps.some((s) => s.id === "step-resolve-dns") ? ["step-resolve-dns"] : undefined });
    }

    if (steps.length === 0) throw new Error("Rule planner could not map this intent");
    return { id: createId(), goal: normalized, source: "rule", steps };
  }
}
