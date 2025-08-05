import { useEffect, useState } from "react";
import Header from "./components/Header";
import ControlBar from "./components/ControlBar";
import ActionLog from "./components/ActionLog";
import SummarySection from "./components/SummarySection";
import Footer from "./components/Footer";
import { sendEventToPage } from "./shared/sendEventToPage";
import type { TraceyAction } from "./types";

export default function Popup() {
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
        }
    };

    const handleReset = () => {
        setSteps([]);
        setPageUrl("");
        setRecording(false);
        sendEventToPage("tracey-stop");
    };

    useEffect(() => {
        chrome.runtime.onMessage.addListener((msg) => {
            if (msg.type === "tracey_action") {
                setSteps((prev) => [...prev, msg.payload]);
            }
        });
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