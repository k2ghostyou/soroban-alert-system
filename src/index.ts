import express from "express";
import { registerRule } from "./rules/registry";
import { largeTransfer, failedTx, repeatedCalls } from "./detectors";
import { startPoller } from "./ingestor/poller";
import { processTransaction } from "./alerts/alertManager";
import apiRoutes from "./api/routes";

// Register built-in detectors
registerRule(largeTransfer);
registerRule(failedTx);
registerRule(repeatedCalls);

// HTTP API
const app = express();
app.use(express.json());
app.use("/", apiRoutes);

const PORT = parseInt(process.env.PORT ?? "3000", 10);
app.listen(PORT, () => console.log(`[api] listening on :${PORT}`));

// Start polling
startPoller(processTransaction);
console.log("[ingestor] poller started");
