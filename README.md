# TON Agent Runtime — Hackathon MVP

Infrastructure-first runtime for AI agents on TON.

This repository is built for the **TON AI Agent Hackathon / Track 1 (Agent Infrastructure)** and is designed to show three things clearly:

1. **Real AI planning**
   Natural language intent is converted into a structured, typed TON execution plan through an LLM planner with a deterministic fallback parser.

2. **Real TON ecosystem integration**
   The runtime can perform **live TON DNS resolution**, **live account / balance reads**, **TON Connect transaction preparation**, **TON Pay payment request preparation**, and includes an **optional MCP bridge** for `@ton/mcp`.

3. **Developer-ready primitives**
   The project exposes reusable primitives for building Telegram-native or backend-native AI agents on TON:
   - intent → plan
   - validation / policy gates
   - live TON reads
   - transaction preparation
   - payment requests
   - event trace
   - extensibility hooks

## Why this is not just a mock scaffold

The previous scaffold only simulated TON behavior.
This version closes the two critical gaps:

- **TON integration gap**
  Live provider modules for TON DNS, account lookup, balance reads, payment request preparation, TON Connect transaction preparation, and MCP bridge wiring.

- **AI gap**
  A real `OpenAIPlanner` converts natural-language goals into typed action plans, then the runtime validates and executes those plans safely.

## What the MVP demonstrates

### Core flow
`user intent -> LLM plan -> schema validation -> policy validation -> live TON reads / transaction preparation -> event trace`

### Supported action types
- `resolve_dns`
- `get_account`
- `get_balance`
- `prepare_transfer`
- `prepare_payment_request`
- `emit_event`
- `score_risk`

### Runtime modes
- `mock`
- `live-readonly`
- `prepare`
- `mcp`

## Example intents

```bash
npm run dev -- run --intent "Resolve foundation.ton and get its TON balance"
npm run dev -- run --intent "Prepare a transfer of 1.5 TON to foundation.ton with memo Hackathon demo"
npm run dev -- run --intent "Create a TON payment request for 2 TON to EQ... with memo Subscription"
```

## Quick start

```bash
cp .env.example .env
npm install
npm run build
npm run dev -- scenario live-dns-balance
```

If you want real AI planning:

```bash
npm run dev -- run --intent "Resolve foundation.ton and get its TON balance"
```

If `OPENAI_API_KEY` is absent or the call fails, the runtime falls back to the deterministic rule parser.

## MCP support

This repository includes an **optional MCP bridge** for `@ton/mcp`.
You can run MCP separately:

```bash
npx @ton/mcp@alpha --http 3000
```

Then set:

```env
ENABLE_MCP=true
TON_MCP_MODE=http
TON_MCP_HTTP_URL=http://localhost:3000/mcp
```

And execute in `mcp` mode:

```bash
npm run dev -- run --intent "Resolve foundation.ton and get its TON balance" --mode mcp
```

> The MCP adapter is intentionally isolated behind an adapter boundary because `@ton/mcp` is alpha and may change.

## TON Connect / TON Pay

The project prepares:
- TON Connect payloads for wallet approval flows
- TON Pay payment request URLs and metadata

These are the right artifacts for a hackathon MVP because they preserve wallet safety and allow approval to happen in a proper wallet layer instead of hidden server signing.

## Repository structure

```txt
contracts/
  AgentRegistry.tact
public/
  tonconnect-manifest.json
src/
  core/
  providers/
  runtime/
  scenarios/
  ton/
  types/
tests/
```

## Demo scenarios

### 1. Live DNS + balance
```bash
npm run dev -- scenario live-dns-balance
```

### 2. Payment preparation
```bash
npm run dev -- scenario payment-prep
```

### 3. MCP bridge flow
```bash
npm run dev -- scenario mcp-balance --mode mcp
```

## Why this fits Track 1

This is **agent infrastructure**, not a single bot product:
- wallet-integrated execution preparation
- payment primitives
- TON-native action planner
- agent-safe policy layer
- optional MCP integration
- reusable runtime for Telegram or backend agents

## Production notes

This is a hackathon-ready MVP, not a custody system.
It intentionally favors:
- explicit wallet approval
- readonly live TON queries
- prepared transaction objects instead of silent signing
- adapter boundaries for future TON / MCP changes


## Recommended live demos

- `npm run dev -- scenario live-address-balance` — stable live balance query for a known mainnet address.
- `npm run dev -- scenario live-dns-balance` — TON DNS resolution demo that gracefully reports when a domain exists but has no wallet record.
