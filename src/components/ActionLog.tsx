import React from "react";
import type { TraceyAction } from "../types";

/**
 * Render a single TraceyAction as a styled JSX element.
 */
function formatActionJSX(action: TraceyAction) {
  const target = action.name || action.selector;

  let actionLabel;
  let actionDescription;
  let colorClass;

  switch (action.type) {
    case "click":
      actionLabel = "CLICK";
      colorClass = "text-blue-600";
      actionDescription = (
        <>
          Click on <span className="font-semibold">{target}</span>
        </>
      );
      break;

    case "input":
      actionLabel = "INPUT";
      colorClass = "text-green-600";
      actionDescription = (
        <>
          Enter{" "}
          <span className="font-mono text-green-700">"{action.value}"</span>{" "}
          into <span className="font-semibold">{target}</span>
        </>
      );
      break;

    default:
      actionLabel = "UNKNOWN";
      colorClass = "text-red-600";
      actionDescription = (
        <>
          Unknown action on <span className="font-semibold">{target}</span>
        </>
      );
      break;
  }

  return (
    <li className="bg-white p-1.5 rounded shadow-sm border">
      <div className={`font-bold mb-0.5 ${colorClass}`}>{actionLabel}</div>
      <div className="text-gray-800">{actionDescription}</div>
    </li>
  );
}

export default function ActionLog({ steps }: { steps: TraceyAction[] }) {
  return (
    <div className="text-xs border rounded bg-gray-50 max-h-40 overflow-auto p-2">
      <p className="text-gray-500 mb-1 font-semibold">Live Actions:</p>

      {steps.length === 0 ? (
        <p className="text-gray-400 text-center">No actions recorded yet.</p>
      ) : (
        <ul className="space-y-1">
          {steps.map((s, i) => (
            <React.Fragment key={i}>{formatActionJSX(s)}</React.Fragment>
          ))}
        </ul>
      )}
    </div>
  );
}

