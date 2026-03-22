# TON Agent Runtime

TON-native AI runtime for agent infrastructure.

## What it does

TON Agent Runtime converts natural-language intents into validated TON workflows.

Flow:

`intent -> AI plan -> validation -> TON execution / payment preparation -> event trace`

This project is built for **TON AI Agent Hackathon / Track 1: Agent Infrastructure**.

## Why it fits Track 1

This is infrastructure for builders, not just a single bot.

It provides:

- AI planning for TON-native actions
- TON DNS resolution
- live TON account and balance reads
- TON payment request preparation
- TON transfer preparation
- validation and policy checks
- structured workflow execution
- event trace for every step
- optional MCP adapter path for `@ton/mcp`

## What is already implemented

### AI layer
- OpenAI planner converts user intent into a structured action plan
- deterministic rule parser fallback exists, but the demo should show `source: "ai"`

### TON layer
- live TON DNS resolution
- live account reads
- live balance reads
- TON Pay style payment request preparation
- TON Connect style transfer preparation
- optional MCP bridge support

### Runtime layer
- action validation
- policy validation
- step dependencies
- graceful skip logic
- structured execution events

## Main demo commands

### 1. AI + TON DNS
```bash
npm run dev -- run --intent "Resolve foundation.ton and get its TON balance"
```

### 2. AI + payment flow
```bash
npm run dev -- run --intent "Prepare a TON payment request for 1 TON to EQDXZ2c5LnA12Eum-DlguTmfYkMOvNeFCh4rBD0tgmwjcFI-"
```

### 3. Live TON balance
```bash
npm run dev -- scenario live-address-balance
```

## What judges should see

### Demo 1 — AI + TON DNS
Expected highlights:
- `source: "ai"`
- `type: "resolve_dns"`
- `status: "unresolved_wallet"`
- `exists: true`
- dependent steps are safely skipped

This proves:
- AI generates the workflow
- TON DNS is handled correctly
- the runtime understands TON-specific edge cases

### Demo 2 — AI + payment request
Expected highlights:
- `source: "ai"`
- `type: "prepare_payment_request"`
- output contains `mode: "ton-pay"`
- output contains a `ton://transfer/...` URL

This proves:
- AI creates TON payment workflows
- the runtime exposes reusable payment primitives

### Demo 3 — live TON read
Expected highlights:
- `provider: "toncenter"`
- real `ton` balance value in output

This proves:
- the runtime is not mock-only
- TON integration is live

## Quick start

```bash
cp .env.example .env
npm install
npm run build
```

Then run:

```bash
npm run dev -- run --intent "Resolve foundation.ton and get its TON balance"
npm run dev -- run --intent "Prepare a TON payment request for 1 TON to EQDXZ2c5LnA12Eum-DlguTmfYkMOvNeFCh4rBD0tgmwjcFI-"
npm run dev -- scenario live-address-balance
```

## MCP

Optional MCP path is supported.

Run MCP separately:

```bash
npx @ton/mcp@alpha --http 3000
```

Then configure:

```env
ENABLE_MCP=true
TON_MCP_MODE=http
TON_MCP_HTTP_URL=http://localhost:3000/mcp
```

## Core idea

This project is not a generic chatbot.

It is a TON-native execution runtime for AI agents:
- AI builds the plan
- runtime validates the plan
- TON layer executes or prepares TON-native actions safely

## Positioning

Best submission category: **Track 1 — Agent Infrastructure**

Why:
- developer tooling
- TON primitives
- payment flows
- reusable execution layer
- optional MCP compatibility
