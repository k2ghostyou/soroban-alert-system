import { Rule, SorobanTx, RuleMatch } from "../rules/types";

export const failedTx: Rule = {
  name: "failed_tx",
  evaluate(tx: SorobanTx): RuleMatch | null {
    if (tx.status !== "FAILED") return null;
    return {
      rule: "failed_tx",
      tx_hash: tx.hash,
      payload: { status: tx.status, ledger: tx.ledger },
    };
  },
};
