import type { TraceyAction } from "../types";


export function formatSteps(actions: TraceyAction[], url: string) {
    const summary: string[] = [];
    if (url) summary.push(`1. Visit ${url}`);

    let stepNum = summary.length + 1;
    const lastInputBySelector: Record<string, string> = {};

    actions.forEach((action) => {
        if (action.type === "input") {
            // Track latest input per selector
            if (action.type === "input" && action.selector && action.value) {
                lastInputBySelector[action.selector] = action.value;
            }
        } else if (action.type === "click") {
            const label = action.selector || "unknown element";
            summary.push(`${stepNum++}. Click on ${label}`);
        }
    });

    // Add latest input steps after clicks
    Object.entries(lastInputBySelector).forEach(([selector, value]) => {
        summary.push(`${stepNum++}. Enter "${value}" into ${selector}`);
    });

    return summary;
}
