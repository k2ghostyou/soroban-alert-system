import { Router } from "express";
import { getAlerts } from "../storage/alertStore";
import { listRules } from "../rules/registry";

const router = Router();

// GET /alerts?limit=100
router.get("/alerts", (req, res) => {
  const limit = parseInt((req.query.limit as string) ?? "100", 10);
  res.json(getAlerts(limit));
});

// GET /rules
router.get("/rules", (_req, res) => {
  res.json(listRules());
});

export default router;
