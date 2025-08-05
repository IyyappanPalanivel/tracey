console.log("Tracey content script loaded");

let isRecording = false;
let actions = [];

function getSelector(element) {
  if (!element) return '';
  if (element.id) return `#${element.id}`;
  if (element.className) return `.${element.className.toString().split(' ').join('.')}`;
  return element.tagName.toLowerCase();
}

function recordAction(type, element, value = null) {
  const selector = getSelector(element);
  const action = {
    type,
    selector,
    value,
    timestamp: new Date().toISOString(),
  };
  actions.push(action);

  // Send action to popup
  chrome.runtime.sendMessage({ type: "tracey_action", payload: action });
}

// Start recording
window.addEventListener("tracey-start", () => {
  isRecording = true;
  actions = [];
  console.log("[Tracey] Recording started");
});

// Stop recording
window.addEventListener("tracey-stop", () => {
  isRecording = false;
  console.log("[Tracey] Recording stopped");
  console.log("[Tracey] Actions:", actions);
  chrome.runtime.sendMessage({ type: "tracey_summary", payload: actions });
});

// Listen for DOM events
document.addEventListener("click", (e) => {
  if (isRecording) recordAction("click", e.target);
});

document.addEventListener("input", (e) => {
  if (isRecording && e.target.tagName === "INPUT") {
    recordAction("input", e.target, e.target.value);
  }
});
