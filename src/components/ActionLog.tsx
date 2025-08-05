import type { TraceyAction } from "../types";


export default function ActionLog({ steps }: { steps: TraceyAction[] }) {
  return (
    <div className="text-xs border rounded bg-gray-50 max-h-40 overflow-auto p-2">
      <p className="text-gray-500 mb-1">Live Actions:</p>
      <ul className="space-y-0.5">
        {steps.map((s, i) => (
          <li key={i}>
            <span className="text-gray-600 font-mono">{s.type.toUpperCase()}</span> on{' '}
            <span className="text-gray-800">{s.selector}</span>
            {s.value ? ` → "${s.value}"` : ''}
          </li>
        ))}
      </ul>
    </div>
  );
}
