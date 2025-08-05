chrome.runtime.onInstalled.addListener(() => {
  console.log("Tracey installed");
});

chrome.webNavigation.onCompleted.addListener(({ tabId, frameId }) => {
  if (frameId !== 0) return;

  chrome.scripting.executeScript({
    target: { tabId },
    files: ["content.js"]
  });
});

chrome.runtime.onInstalled.addListener(() => {
  console.log("✅ Tracey Extension Installed");
});

