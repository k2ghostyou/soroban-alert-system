# soroban-alert-system

## What it solves

On-chain activity on Soroban is hard to monitor in real time. Teams running smart contracts have no built-in way to get notified when something goes wrong or unusual — a large token transfer, a failing transaction, or a contract being hammered with repeated calls. Without visibility, incidents go undetected until users report them.

## What it does

`soroban-alert-system` is a lightweight backend service that watches the Soroban blockchain and alerts your team the moment a rule is triggered. It polls a Soroban RPC node on every ledger, evaluates each transaction against a set of configurable rules, stores matches in SQLite, and sends alerts to Discord or Slack via webhook.

Rules are isolated modules — drop in a new file and call `registerRule()` to add custom detection logic without touching the core pipeline. Built-in rules cover the most common cases: large transfers, failed transactions, and repeated contract calls.

## Setup

```bash
npm install && cp .env.example .env && npm run dev
```

## Config (`.env`)

| Variable | Default | Notes |
|---|---|---|
| `SOROBAN_RPC_URL` | `https://soroban-testnet.stellar.org` | RPC endpoint |
| `POLL_INTERVAL_MS` | `5000` | ms between ledger polls |
| `WEBHOOK_URL` | — | Discord/Slack webhook; leave empty to disable |
| `WEBHOOK_TYPE` | `discord` | `discord` or `slack` |
| `LARGE_TRANSFER_THRESHOLD` | `1000000000` | stroops (= 1000 XLM) |
| `REPEATED_CALLS_THRESHOLD` | `5` | calls/60 s before alert |
| `DB_PATH` | `./alerts.db` | SQLite path |
| `PORT` | `3000` | HTTP port |

## API

```
GET /alerts?limit=100   # alert history
GET /rules              # active rule names
```

## Adding a rule

```ts
import { Rule, SorobanTx, RuleMatch } from "./src/rules/types";
import { registerRule } from "./src/rules/registry";

registerRule({
  name: "my_rule",
  evaluate(tx: SorobanTx): RuleMatch | null {
    if (!/* condition */) return null;
    return { rule: "my_rule", tx_hash: tx.hash, payload: {} };
  },
});
```

## Structure

```
src/
  ingestor/   poller.ts
  detectors/  largeTransfer.ts  failedTx.ts  repeatedCalls.ts
  rules/      types.ts  registry.ts
  alerts/     alertManager.ts
  storage/    db.ts  alertStore.ts
  webhook/    dispatcher.ts
  api/        routes.ts
  index.ts
```
