import { useEffect, useState } from 'react';
import './App.css'
import { sendEventToPage } from './shared/sendEventToPage';
import { formatSteps } from './shared/formatSteps';
import type { TraceyAction } from './types';

function App() {
  const [recording, setRecording] = useState(false);
  const [steps, setSteps] = useState<TraceyAction[]>([]);
  const [pageUrl, setPageUrl] = useState("");

  const toggleRecording = () => {
    const event = recording ? "tracey-stop" : "tracey-start";
    sendEventToPage(event);
    setRecording(!recording);
    if (!recording) {
      setSteps([]);
      chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
        setPageUrl(tabs[0]?.url ?? "");
      });
    } // Reset steps on new recording
  };

  useEffect(() => {
    chrome.runtime.onMessage.addListener((msg) => {
      if (msg.type === "tracey_action") {
        setSteps((prev) => [...prev, msg.payload]);
      }
    });
  }, []);

  const handleCopy = () => {
    const text = formatSteps(steps, pageUrl).join("\n");
    navigator.clipboard.writeText(text).then(() => {
      alert("Steps copied to clipboard!");
    });
  };

  return (
    <div className="min-w-[300px] p-4">
      <h1 className="text-lg font-bold mb-2">Tracey Recorder</h1>
      <button
        onClick={toggleRecording}
        className={`px-4 py-2 rounded font-medium ${recording ? "bg-red-500" : "bg-green-600"
          } text-white`}
      >
        {recording ? "Stop Recording" : "Start Recording"}
      </button>

      <div className="mt-4">
        <p className="text-sm text-gray-500 mb-1">Captured Steps:</p>
        <ul className="text-xs space-y-1 max-h-48 overflow-auto border p-2 rounded bg-gray-50">
          {steps.map((s, idx) => (
            <li key={idx}>
              {s.type.toUpperCase()} on <code>{s.selector}</code>
              {s.value ? ` → "${s.value}"` : ""}
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-4">
        <p className="text-sm font-medium">Summary:</p>
        <pre className="bg-gray-100 p-2 rounded text-xs whitespace-pre-wrap max-h-48 overflow-auto border">
          {formatSteps(steps, pageUrl).join("\n")}
        </pre>
        <button
          onClick={handleCopy}
          className="mt-2 px-3 py-1 text-sm bg-blue-600 text-white rounded hover:bg-blue-700"
        >
          Copy to Clipboard
        </button>
      </div>
    </div>
  );
}

export default App;
