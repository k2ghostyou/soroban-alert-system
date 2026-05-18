import { SorobanTx } from "../rules/types";
import { evaluateAll } from "../rules/registry";
import { saveAlert } from "../storage/alertStore";
import { dispatch } from "../webhook/dispatcher";

export async function processTransaction(tx: SorobanTx): Promise<void> {
  const matches = evaluateAll(tx);
  for (const match of matches) {
    saveAlert({
      rule: match.rule,
      tx_hash: match.tx_hash,
      payload: JSON.stringify(match.payload),
    });
    await dispatch(match);
  }
}
