import { useEffect, useState } from "react";
import Header from "./components/Header";
import ControlBar from "./components/ControlBar";
import ActionLog from "./components/ActionLog";
import SummarySection from "./components/SummarySection";
import Footer from "./components/Footer";
import { sendEventToPage } from "./shared/sendEventToPage";
import type { TraceyAction } from "./types";

// Define the message type interface
interface ChromeMessage {
  type: string;
  payload: TraceyAction;
  isRecording?: boolean;
  steps?: TraceyAction[];
}

export default function Popup() {
    const [recording, setRecording] = useState(false);
    const [steps, setSteps] = useState<TraceyAction[]>([]);
    const [pageUrl, setPageUrl] = useState("");

    const toggleRecording = () => {
        const newRecordingState = !recording;
        const messageType = newRecordingState ? "start_recording" : "stop_recording";
        const eventType = newRecordingState ? "tracey-start" : "tracey-stop";

        // Update background script
        chrome.runtime.sendMessage({ type: messageType });

        // Update content script
        sendEventToPage(eventType);

        setRecording(newRecordingState);

        if (newRecordingState) {
            setSteps([]);
            chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
                setPageUrl(tabs[0]?.url ?? "");
            });
        }
    };

    const handleReset = () => {
        chrome.runtime.sendMessage({ type: "reset_recording" });
        sendEventToPage("tracey-stop");
        setSteps([]);
        setPageUrl("");
        setRecording(false);
    };

    useEffect(() => {
        // Restore state from background script on popup open
        chrome.runtime.sendMessage({ type: "get_recording_state" }, (response) => {
            if (response) {
                setRecording(response.isRecording);
                setSteps(response.steps);
            }
        });

        // Listen for updates from background script
        const messageListener = (msg: ChromeMessage) => {
            if (msg.type === "tracey_action") {
                setSteps((prev) => [...prev, msg.payload]);
            }
        };

        chrome.runtime.onMessage.addListener(messageListener);
        return () => chrome.runtime.onMessage.removeListener(messageListener);
    }, []);

    return (
        <div className="w-[360px] min-h-[500px] p-4 bg-white text-gray-800 font-sans space-y-4">
            <Header isRecording={recording} />
            <ControlBar isRecording={recording} onToggle={toggleRecording} onReset={handleReset} />
            <ActionLog steps={steps} />
            <SummarySection steps={steps} pageUrl={pageUrl} />
            <Footer />
        </div>
    );
}