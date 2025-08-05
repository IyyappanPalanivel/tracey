import { useState } from "react";
import { formatSteps } from "../shared/formatSteps";
import type { TraceyAction } from "../types";

export default function SummarySection({
  steps,
  pageUrl,
}: {
  steps: TraceyAction[];
  pageUrl: string;
}) {
  const summary = formatSteps(steps, pageUrl);
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(summary.join("\n"));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-1">
        <p className="text-sm font-medium">Steps to Reproduce</p>
        <button
          onClick={handleCopy}
          className="text-xs text-blue-600 hover:underline relative"
        >
          {copied ? "Copied!" : "Copy"}
        </button>
      </div>

      {summary.length === 0 ? (
        <p className="text-xs text-gray-400 text-center bg-gray-50 py-2 rounded border">
          No actions recorded yet.
        </p>
      ) : (
        <pre className="bg-gray-100 border p-2 rounded text-xs whitespace-pre-wrap max-h-40 overflow-auto">
          {summary.join("\n")}
        </pre>
      )}
    </div>
  );
}
