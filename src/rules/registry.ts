import { Rule, SorobanTx, RuleMatch } from "./types";

const registry: Map<string, Rule> = new Map();

export function registerRule(rule: Rule): void {
  registry.set(rule.name, rule);
}

export function evaluateAll(tx: SorobanTx): RuleMatch[] {
  const matches: RuleMatch[] = [];
  for (const rule of registry.values()) {
    const match = rule.evaluate(tx);
    if (match) matches.push(match);
  }
  return matches;
}

export function listRules(): string[] {
  return [...registry.keys()];
}
