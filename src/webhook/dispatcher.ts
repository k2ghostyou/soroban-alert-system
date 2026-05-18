import axios from "axios";
import { RuleMatch } from "../rules/types";

function buildPayload(match: RuleMatch, webhookType: string): Record<string, unknown> {
  const text = `🚨 *${match.rule}* triggered on \`${match.tx_hash}\`\n\`\`\`${JSON.stringify(match.payload, null, 2)}\`\`\``;

  if (webhookType === "slack") {
    return { text };
  }
  // Discord
  return { content: text };
}

export async function dispatch(match: RuleMatch): Promise<void> {
  const webhookUrl = process.env.WEBHOOK_URL ?? "";
  if (!webhookUrl) return;
  const webhookType = (process.env.WEBHOOK_TYPE ?? "discord").toLowerCase();
  try {
    await axios.post(webhookUrl, buildPayload(match, webhookType));
  } catch (err) {
    console.error("[webhook] dispatch failed:", (err as Error).message);
  }
}
