import { largeTransfer } from "../../src/detectors/largeTransfer";
import { failedTx } from "../../src/detectors/failedTx";
import { repeatedCalls } from "../../src/detectors/repeatedCalls";
import { SorobanTx } from "../../src/rules/types";

const baseTx: SorobanTx = {
  hash: "abc123",
  status: "SUCCESS",
  ledger: 1,
};

describe("largeTransfer", () => {
  it("returns null when amount is below threshold", () => {
    expect(largeTransfer.evaluate({ ...baseTx, amount: 500n })).toBeNull();
  });

  it("returns null when amount is undefined", () => {
    expect(largeTransfer.evaluate(baseTx)).toBeNull();
  });

  it("fires when amount exceeds threshold", () => {
    const match = largeTransfer.evaluate({ ...baseTx, amount: 2_000_000_000n });
    expect(match).not.toBeNull();
    expect(match?.rule).toBe("large_transfer");
  });
});

describe("failedTx", () => {
  it("returns null for successful tx", () => {
    expect(failedTx.evaluate(baseTx)).toBeNull();
  });

  it("fires for failed tx", () => {
    const match = failedTx.evaluate({ ...baseTx, status: "FAILED" });
    expect(match).not.toBeNull();
    expect(match?.rule).toBe("failed_tx");
  });
});

describe("repeatedCalls", () => {
  const callTx: SorobanTx = {
    ...baseTx,
    contractId: "CABC",
    functionName: "transfer",
    sourceAccount: "GABC",
  };

  it("returns null when below threshold", () => {
    // fresh key — first call should not fire (threshold default is 5)
    const match = repeatedCalls.evaluate({ ...callTx, hash: "unique-below" });
    expect(match).toBeNull();
  });

  it("fires after threshold is reached", () => {
    const tx: SorobanTx = {
      ...baseTx,
      contractId: "CFIRE",
      functionName: "fn",
      sourceAccount: "GFIRE",
    };
    let match = null;
    for (let i = 0; i < 5; i++) {
      match = repeatedCalls.evaluate({ ...tx, hash: `h${i}` });
    }
    expect(match).not.toBeNull();
    expect(match?.rule).toBe("repeated_calls");
  });
});
