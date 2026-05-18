export interface SorobanTx {
  hash: string;
  status: "SUCCESS" | "FAILED";
  ledger: number;
  contractId?: string;
  functionName?: string;
  amount?: bigint;
  sourceAccount?: string;
}

export interface RuleMatch {
  rule: string;
  tx_hash: string;
  payload: Record<string, unknown>;
}

export interface Rule {
  name: string;
  evaluate(tx: SorobanTx): RuleMatch | null;
}
