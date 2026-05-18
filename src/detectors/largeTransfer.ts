import { Rule, SorobanTx, RuleMatch } from "../rules/types";

const THRESHOLD = BigInt(process.env.LARGE_TRANSFER_THRESHOLD ?? "1000000000"); // 1000 XLM in stroops

export const largeTransfer: Rule = {
  name: "large_transfer",
  evaluate(tx: SorobanTx): RuleMatch | null {
    if (tx.amount === undefined || tx.amount <= THRESHOLD) return null;
    return {
      rule: "large_transfer",
      tx_hash: tx.hash,
      payload: { amount: tx.amount.toString(), threshold: THRESHOLD.toString() },
    };
  },
};
