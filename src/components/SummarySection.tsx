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

  const handleCopy = () => {
    navigator.clipboard.writeText(summary.join("\n"));
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-1">
        <p className="text-sm font-medium">Steps to Reproduce</p>
        <button
          onClick={handleCopy}
          className="text-xs text-blue-600 hover:underline"
        >
          Copy
        </button>
      </div>
      <pre className="bg-gray-100 border p-2 rounded text-xs whitespace-pre-wrap max-h-40 overflow-auto">
        {summary.join("\n")}
      </pre>
    </div>
  );
}
