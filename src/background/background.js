// background.js
let isRecording = false;
let recordedSteps = [];

// Listen for messages from content script
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === "tracey_action") {
    // Store the action
    recordedSteps.push(message.payload);
    
    // Save to storage for persistence
    chrome.storage.local.set({ 
      recordedSteps: recordedSteps,
      isRecording: isRecording 
    });
    
    // Forward to popup if it's open (will fail silently if closed)
    chrome.runtime.sendMessage(message).catch(() => {
      // Ignore connection errors when popup is closed
    });
  }
  
  if (message.type === "get_recording_state") {
    sendResponse({ 
      isRecording: isRecording,
      steps: recordedSteps 
    });
  }
  
  if (message.type === "start_recording") {
    isRecording = true;
    recordedSteps = [];
    chrome.storage.local.set({ isRecording: true, recordedSteps: [] });
  }
  
  if (message.type === "stop_recording") {
    isRecording = false;
    chrome.storage.local.set({ isRecording: false });
  }
  
  if (message.type === "reset_recording") {
    isRecording = false;
    recordedSteps = [];
    chrome.storage.local.clear();
  }
});

// Restore state on startup
chrome.storage.local.get(['isRecording', 'recordedSteps'], (result) => {
  if (result.isRecording !== undefined) isRecording = result.isRecording;
  if (result.recordedSteps) recordedSteps = result.recordedSteps;
});
