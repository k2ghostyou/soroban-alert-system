import db from "./db";

export interface AlertRecord {
  id?: number;
  rule: string;
  tx_hash: string;
  payload: string;
  triggered_at?: string;
}

export function saveAlert(alert: Omit<AlertRecord, "id" | "triggered_at">): void {
  db.prepare(
    "INSERT INTO alerts (rule, tx_hash, payload) VALUES (?, ?, ?)"
  ).run(alert.rule, alert.tx_hash, alert.payload);
}

export function getAlerts(limit = 100): AlertRecord[] {
  return db
    .prepare("SELECT * FROM alerts ORDER BY triggered_at DESC LIMIT ?")
    .all(limit) as AlertRecord[];
}
