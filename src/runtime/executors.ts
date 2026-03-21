import type { RuntimeContext } from "./context.js";
import type { WorkflowStep } from "../types/runtime.js";
import { createId } from "../utils/ids.js";
import { nowIso } from "../utils/time.js";
import { isTonDomain } from "../utils/ton.js";

function asRecord(value: unknown): Record<string, unknown> {
  return value as Record<string, unknown>;
}

function skipped(reason: string, details: Record<string, unknown> = {}): Record<string, unknown> {
  return { status: 'skipped', reason, ...details };
}

function resolveValue(input: unknown, memory: Map<string, Record<string, unknown>>): unknown {
  if (typeof input !== "string" || !input.startsWith("$")) return input;
  const parts = input.slice(1).split(".");
  const stepId = parts.shift()!;
  return memory.get(stepId)?.[parts.join(".") || parts[0] || ""];
}

function resolveParams(step: WorkflowStep, memory: Map<string, Record<string, unknown>>): Record<string, unknown> {
  return Object.fromEntries(Object.entries(step.params).map(([k, v]) => [k, resolveValue(v, memory)]));
}

export async function executeStep(ctx: RuntimeContext, step: WorkflowStep): Promise<Record<string, unknown>> {
  const params = resolveParams(step, ctx.memory);
  switch (step.type) {
    case "resolve_dns": {
      const domain = String(params.domain);
      if (ctx.config.mode === "mcp" && ctx.mcp) return asRecord(await ctx.mcp.resolveDns(domain));
      return asRecord(await ctx.ton.resolveDns(domain));
    }
    case "get_account": {
      const addressParam = params.address;
      if (typeof addressParam !== 'string' || !addressParam || addressParam === 'undefined' || addressParam === 'null') {
        return skipped('missing_address', { message: 'Account query skipped because no resolved address is available' });
      }
      if (isTonDomain(addressParam)) {
        const resolution = await ctx.ton.resolveDns(addressParam);
        if (resolution.status !== 'resolved' || !resolution.address) {
          return skipped('dns_unresolved_wallet', { domain: addressParam, message: resolution.message ?? 'Domain has no wallet address record' });
        }
        return asRecord(await ctx.ton.getAccount(resolution.address));
      }
      return asRecord(await ctx.ton.getAccount(addressParam));
    }
    case "get_balance": {
      const addressParam = params.address;
      if (typeof addressParam !== 'string' || !addressParam || addressParam === 'undefined' || addressParam === 'null') {
        return skipped('missing_address', { message: 'Balance query skipped because no resolved address is available' });
      }
      if (ctx.config.mode === "mcp" && ctx.mcp) return asRecord(await ctx.mcp.getBalance(addressParam));
      if (isTonDomain(addressParam)) {
        const resolution = await ctx.ton.resolveDns(addressParam);
        if (resolution.status !== 'resolved' || !resolution.address) {
          return skipped('dns_unresolved_wallet', { domain: addressParam, message: resolution.message ?? 'Domain has no wallet address record' });
        }
        return asRecord(await ctx.ton.getBalance(resolution.address));
      }
      return asRecord(await ctx.ton.getBalance(addressParam));
    }
    case "prepare_transfer": {
      const to = String(params.to);
      const amountTon = String(params.amountTon);
      const memo = typeof params.memo === "string" ? params.memo : undefined;
      if (!to || to === 'undefined' || to === 'null') {
        return skipped('missing_recipient', { message: 'Transfer preparation skipped because no recipient address is available' });
      }
      if (ctx.config.mode === "mcp" && ctx.mcp) {
        return asRecord(await ctx.mcp.prepareTransfer({ to, amountTon, memo }));
      }
      return asRecord(ctx.tonConnect.prepareTransfer({ to, amountTon, memo }));
    }
    case "prepare_payment_request": {
      const recipient = String(params.recipient);
      if (!recipient || recipient === 'undefined' || recipient === 'null') {
        return skipped('missing_recipient', { message: 'Payment request preparation skipped because no recipient address is available' });
      }
      return asRecord(
        ctx.tonPay.prepare({
          recipient,
          amountTon: String(params.amountTon),
          memo: typeof params.memo === "string" ? params.memo : undefined,
        }),
      );
    }
    case "score_risk": {
      const amountTon = Number(params.amountTon ?? 0);
      return {
        risk: amountTon > ctx.policy.maxTransferAmount * 0.7 ? "medium" : "low",
        recommendedMode: ctx.config.mode === "mcp" ? "approval-required" : "prepare-only",
      };
    }
    case "emit_event": {
      const event = {
        id: createId(),
        type: String(params.name ?? "runtime.custom"),
        timestamp: nowIso(),
        payload: (params.payload as Record<string, unknown>) ?? {},
      };
      ctx.eventBus.emit(event);
      return { eventId: event.id, eventType: event.type };
    }
    default:
      throw new Error(`Unsupported action type ${step.type}`);
  }
}
