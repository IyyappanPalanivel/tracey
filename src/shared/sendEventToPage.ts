export const sendEventToPage = (eventName: string) => {
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    if (!tabs[0]?.id) return;
    chrome.scripting.executeScript({
      target: { tabId: tabs[0].id },
      func: (eventName) => window.dispatchEvent(new CustomEvent(eventName)),
      args: [eventName],
    });
  });
};
