import type { TraceyAction } from "../types";

/**
 * Convert a list of TraceyActions into human-readable step summary.
 * 
 * Example Output:
 * 1. Visit https://example.com
 * 2. Click on "Continue"
 * 3. Enter "admin@example.com" into "Email"
 */
export function formatSteps(actions: TraceyAction[], url: string): string[] {
  const summary: string[] = [];

  if (url) summary.push(`1. Visit ${url}`);

  const finalSteps: string[] = [];
  const seenClicks = new Set<string>();
  const inputMap = new Map<string, { value: string; index: number }>();

  // First pass: track final input value and its last index
  actions.forEach((action, index) => {
    if (action.type === "input" && action.value) {
      const key = action.name || action.selector || "unknown input";
      inputMap.set(key, { value: action.value, index });
    }
  });

  let stepNum = summary.length + 1;

  // Second pass: build ordered summary
  actions.forEach((action, index) => {
    const target =
      action.name?.trim() || action.selector?.trim() || "unknown element";
    const cleaned = target.replace(/\s+/g, " ").trim().slice(0, 50);

    if (action.type === "click") {
      if (!seenClicks.has(cleaned)) {
        finalSteps.push(`${stepNum++}. Click on "${cleaned}"`);
        seenClicks.add(cleaned);
      }
    }

    if (action.type === "input" && action.value) {
      const key = target;
      const last = inputMap.get(key);
      if (last?.index === index) {
        finalSteps.push(`${stepNum++}. Enter "${last.value}" into ${target}`);
      }
    }
  });

  return [...summary, ...finalSteps];
}
