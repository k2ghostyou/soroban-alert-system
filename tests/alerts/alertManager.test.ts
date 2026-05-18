import { processTransaction } from "../../src/alerts/alertManager";
import * as registry from "../../src/rules/registry";
import * as alertStore from "../../src/storage/alertStore";
import * as dispatcher from "../../src/webhook/dispatcher";
import { SorobanTx, RuleMatch } from "../../src/rules/types";

jest.mock("../../src/rules/registry");
jest.mock("../../src/storage/alertStore");
jest.mock("../../src/webhook/dispatcher");

const tx: SorobanTx = { hash: "tx1", status: "SUCCESS", ledger: 1 };

const match: RuleMatch = {
  rule: "failed_tx",
  tx_hash: "tx1",
  payload: { status: "FAILED" },
};

beforeEach(() => jest.clearAllMocks());

it("saves and dispatches each match", async () => {
  (registry.evaluateAll as jest.Mock).mockReturnValue([match]);
  (dispatcher.dispatch as jest.Mock).mockResolvedValue(undefined);

  await processTransaction(tx);

  expect(alertStore.saveAlert).toHaveBeenCalledWith({
    rule: match.rule,
    tx_hash: match.tx_hash,
    payload: JSON.stringify(match.payload),
  });
  expect(dispatcher.dispatch).toHaveBeenCalledWith(match);
});

it("does nothing when no rules match", async () => {
  (registry.evaluateAll as jest.Mock).mockReturnValue([]);

  await processTransaction(tx);

  expect(alertStore.saveAlert).not.toHaveBeenCalled();
  expect(dispatcher.dispatch).not.toHaveBeenCalled();
});
