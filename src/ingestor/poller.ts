import axios from "axios";
import { SorobanTx } from "../rules/types";

const RPC_URL = process.env.SOROBAN_RPC_URL ?? "https://soroban-testnet.stellar.org";
const POLL_INTERVAL_MS = parseInt(process.env.POLL_INTERVAL_MS ?? "5000", 10);

interface RpcTransaction {
  txHash: string;
  status: string;
  ledger: number;
  envelopeXdr?: string;
}

function parseTx(raw: RpcTransaction): SorobanTx {
  return {
    hash: raw.txHash,
    status: raw.status === "SUCCESS" ? "SUCCESS" : "FAILED",
    ledger: raw.ledger,
  };
}

async function fetchLatestLedger(): Promise<number> {
  const { data } = await axios.post(RPC_URL, {
    jsonrpc: "2.0",
    id: 1,
    method: "getLatestLedger",
    params: {},
  });
  return data.result.sequence as number;
}

async function fetchTransactions(ledger: number): Promise<SorobanTx[]> {
  const { data } = await axios.post(RPC_URL, {
    jsonrpc: "2.0",
    id: 1,
    method: "getTransactions",
    params: { startLedger: ledger, pagination: { limit: 200 } },
  });
  const txs: RpcTransaction[] = data.result?.transactions ?? [];
  return txs.map(parseTx);
}

export function startPoller(onTx: (tx: SorobanTx) => Promise<void>): void {
  let lastLedger = 0;

  const poll = async () => {
    try {
      const latest = await fetchLatestLedger();
      if (lastLedger === 0) {
        lastLedger = latest - 1;
      }
      if (latest > lastLedger) {
        const txs = await fetchTransactions(lastLedger + 1);
        for (const tx of txs) {
          await onTx(tx);
        }
        lastLedger = latest;
      }
    } catch (err) {
      console.error("[ingestor] poll error:", (err as Error).message);
    }
  };

  setInterval(poll, POLL_INTERVAL_MS);
  poll();
}
