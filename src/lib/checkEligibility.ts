// checkEligibility.ts — decides scheme eligibility with plain rules (no AI).
// Gemini only explains the results this function returns.

export type Lang = "en" | "hi" | "mr";
export type Text = Record<Lang, string>;
export type Profile = Record<string, unknown>;

type Op =
  | "equals" | "notEquals"
  | "lessThan" | "lessThanOrEqual"
  | "greaterThan" | "greaterThanOrEqual"
  | "in" | "notIn";

export interface SimpleRule {
  field: string;
  op: Op;
  value: unknown;
  reason: Text;
  onFail?: "maybe"; // a failed rule makes the scheme "maybe" instead of "not_eligible"
}
export interface AnyOfRule {
  anyOf: Rule[];
  reason: Text;
  onFail?: "maybe";
}
export type Rule = SimpleRule | AnyOfRule;

export interface Scheme {
  id: string;
  name: Text;
  benefit: Text;
  officialUrl: string;
  statesApplicable: string[];
  rules: Rule[];
  exclusions: SimpleRule[];
  listCheck?: Text;
  notes?: Text;
  documents: Record<Lang, string[]>;
}

export type Status = "eligible" | "maybe" | "not_eligible";
type Outcome = "pass" | "fail" | "unknown";

export interface RuleResult {
  outcome: Outcome;
  reason: Text;
  missingFields: string[];
}
export interface SchemeResult {
  schemeId: string;
  status: Status;
  passed: RuleResult[];    // rules met: use these to explain "why you qualify"
  failed: RuleResult[];    // rules not met, plus exclusions that apply
  unknown: RuleResult[];   // rules we could not check: ask these questions next
  toConfirm: Text[];       // exclusions we could not check: ask the user to confirm
  listCheck?: Text;        // official list the user must still check
}

const isMissing = (v: unknown) => v === undefined || v === null || v === "";

function compare(actual: unknown, op: Op, expected: unknown): boolean {
  switch (op) {
    case "equals": return actual === expected;
    case "notEquals": return actual !== expected;
    case "lessThan": return Number(actual) < Number(expected);
    case "lessThanOrEqual": return Number(actual) <= Number(expected);
    case "greaterThan": return Number(actual) > Number(expected);
    case "greaterThanOrEqual": return Number(actual) >= Number(expected);
    case "in": return Array.isArray(expected) && expected.includes(actual);
    case "notIn": return Array.isArray(expected) && !expected.includes(actual);
  }
}

function evalRule(rule: Rule, p: Profile): RuleResult {
  if ("anyOf" in rule) {
    const subs = rule.anyOf.map((r) => evalRule(r, p));
    if (subs.some((s) => s.outcome === "pass")) {
      return { outcome: "pass", reason: subs.find((s) => s.outcome === "pass")!.reason, missingFields: [] };
    }
    const missing = subs.flatMap((s) => s.missingFields);
    return { outcome: missing.length ? "unknown" : "fail", reason: rule.reason, missingFields: missing };
  }
  const v = p[rule.field];
  if (isMissing(v)) return { outcome: "unknown", reason: rule.reason, missingFields: [rule.field] };
  return { outcome: compare(v, rule.op, rule.value) ? "pass" : "fail", reason: rule.reason, missingFields: [] };
}

export function checkScheme(s: Scheme, p: Profile): SchemeResult {
  const res: SchemeResult = { schemeId: s.id, status: "eligible", passed: [], failed: [], unknown: [], toConfirm: [], listCheck: s.listCheck };
  let hardFail = false;
  let soft = false;

  if (!s.statesApplicable.includes("ALL")) {
    if (isMissing(p.state)) { soft = true; res.unknown.push({ outcome: "unknown", reason: { en: "Your state", hi: "आपका राज्य", mr: "तुमचे राज्य" }, missingFields: ["state"] }); }
    else if (!s.statesApplicable.includes(String(p.state))) hardFail = true;
  }

  for (const rule of s.rules) {
    const r = evalRule(rule, p);
    if (r.outcome === "pass") res.passed.push(r);
    else if (r.outcome === "unknown") { res.unknown.push(r); soft = true; }
    else {
      res.failed.push(r);
      if (rule.onFail === "maybe") soft = true; else hardFail = true;
    }
  }

  for (const ex of s.exclusions) {
    const v = p[ex.field];
    if (isMissing(v)) res.toConfirm.push(ex.reason);          // can't check: ask to confirm, don't block
    else if (compare(v, ex.op, ex.value)) { res.failed.push({ outcome: "fail", reason: ex.reason, missingFields: [] }); hardFail = true; }
  }

  res.status = hardFail ? "not_eligible" : soft ? "maybe" : "eligible";
  return res;
}

export function checkEligibility(profile: Profile, schemes: Scheme[]): SchemeResult[] {
  const order: Record<Status, number> = { eligible: 0, maybe: 1, not_eligible: 2 };
  return schemes.map((s) => checkScheme(s, profile)).sort((a, b) => order[a.status] - order[b.status]);
}

// Fields still unknown that would settle the most "maybe" schemes: ask these next, one at a time.
export function nextQuestions(results: SchemeResult[], limit = 3): string[] {
  const counts = new Map<string, number>();
  for (const r of results) if (r.status === "maybe") for (const u of r.unknown) for (const f of u.missingFields) counts.set(f, (counts.get(f) ?? 0) + 1);
  return [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, limit).map(([f]) => f);
}
