import type { TraceyAction } from "../types";

/**
 * Convert a list of TraceyActions into human-readable step summary.
 * 
 * Example Output:
 * 1. Visit https://example.com
 * 2. Click on "Continue"
 * 3. Enter "admin@example.com" into "Email"
 */
export function formatSteps(actions: TraceyAction[], url: string) {
    const summary: string[] = [];
    if (url) summary.push(`1. Visit ${url}`);

    let stepNum = summary.length + 1;
    const lastInputBySelector: Record<string, string> = {};
    const seenClicks = new Set<string>();

    for (const action of actions) {
        if (action.type === "input" && action.selector && action.value) {
            // Always update to latest value (debounced behavior)
            lastInputBySelector[action.selector] = action.value;
        }

        if (action.type === "click") {
            // Avoid duplicate click on same selector (optional)
            const target =
                action.name?.trim() ||
                action.selector?.trim() ||
                "unknown element";

            if (!seenClicks.has(target)) {
                // Simplify combined texts (like "Continue with Google...")
                const cleaned = target.replace(/\s+/g, " ").trim().slice(0, 50);
                summary.push(`${stepNum++}. Click on "${cleaned}"`);
                seenClicks.add(target);
            }
        }
    }

    // Add latest input steps at the top (before clicks if needed)
    Object.entries(lastInputBySelector).forEach(([selector, value]) => {
        summary.splice(
            1, // after URL visit
            0,
            `${stepNum++}. Enter "${value}" into ${selector}`
        );
    });

    return summary;
}
