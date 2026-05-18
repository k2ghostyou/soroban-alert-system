import { DatabaseSync } from "node:sqlite";
import path from "path";

const DB_PATH = process.env.DB_PATH ?? path.join(process.cwd(), "alerts.db");

const db = new DatabaseSync(DB_PATH);

db.exec(`
  CREATE TABLE IF NOT EXISTS alerts (
    id           INTEGER PRIMARY KEY AUTOINCREMENT,
    rule         TEXT    NOT NULL,
    tx_hash      TEXT    NOT NULL,
    payload      TEXT    NOT NULL,
    triggered_at TEXT    NOT NULL DEFAULT (datetime('now'))
  );
`);

export default db;
