import { Rule, SorobanTx, RuleMatch } from "../rules/types";

const WINDOW_MS = 60_000;
const THRESHOLD = parseInt(process.env.REPEATED_CALLS_THRESHOLD ?? "5", 10);

// key: `${contractId}:${functionName}:${sourceAccount}` → timestamps[]
const callLog: Map<string, number[]> = new Map();

export const repeatedCalls: Rule = {
  name: "repeated_calls",
  evaluate(tx: SorobanTx): RuleMatch | null {
    if (!tx.contractId || !tx.functionName) return null;

    const key = `${tx.contractId}:${tx.functionName}:${tx.sourceAccount ?? ""}`;
    const now = Date.now();
    const timestamps = (callLog.get(key) ?? []).filter((t) => now - t < WINDOW_MS);
    timestamps.push(now);
    callLog.set(key, timestamps);

    if (timestamps.length < THRESHOLD) return null;
    return {
      rule: "repeated_calls",
      tx_hash: tx.hash,
      payload: {
        contractId: tx.contractId,
        functionName: tx.functionName,
        count: timestamps.length,
        windowMs: WINDOW_MS,
      },
    };
  },
};
