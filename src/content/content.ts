if (!(window as any).__TRACEY_ALREADY_INJECTED__) {
    (window as any).__TRACEY_ALREADY_INJECTED__ = true;

    console.log("[Tracey] ✅ Content script injected");

    // --- State ---
    let isRecording = false;
    let actions: any[] = [];

    // --- Utilities ---
    function getSelector(element: Element | null): string {
        if (!element) return '';
        if (element.id) return `#${element.id}`;
        if (element.className && typeof element.className === 'string') {
            return `.${element.className.trim().split(/\s+/).join('.')}`;
        }
        return element.tagName.toLowerCase();
    }

    function findLabelForElement(el: HTMLElement | null): string | null {
        if (!el) return null;

        const id = el.id;
        if (id) {
            const label = document.querySelector(`label[for="${id}"]`);
            if (label) return label.textContent?.trim() ?? null;
        }

        const parentLabel = el.closest('label');
        if (parentLabel) return parentLabel.textContent?.trim() ?? null;

        return null;
    }

    function friendlyName(el: HTMLElement | null): string | null {
        if (!el) return null;

        // 1. Try <label for=...>
        const label = findLabelForElement(el);
        if (label) return label;

        // 2. Try placeholder
        const placeholder = el.getAttribute?.("placeholder");
        if (placeholder) return placeholder;

        // 3. Try aria-label, alt, title
        const fallbackAttrs = ["aria-label", "alt", "title"];
        for (const attr of fallbackAttrs) {
            const val = el.getAttribute?.(attr);
            if (val) return val;
        }

        // 4. If input, and has a known type
        if (el.tagName === "INPUT") {
            const type = (el as HTMLInputElement).type;
            if (type && type !== "text") {
                return `${type} input`;
            }
        }

        // 5. Otherwise use visible trimmed text content
        const text = el.textContent?.trim().slice(0, 80);
        return text || null;
    }

    // --- Action Recording ---
    function recordAction(type: "click" | "input", element: Element, value: string | null = null) {
        const selector = getSelector(element);
        const name = friendlyName(element as HTMLElement);

        const action = {
            type,
            selector,
            name,
            value,
            timestamp: new Date().toISOString(),
        };

        actions.push(action);

        // Debug logs
        console.log(`[Tracey] Recorded ${type}:`, {
            selector,
            name,
            value,
        });

        // Send to popup
        // TODO: You can debounce this later to avoid spamming
        chrome.runtime.sendMessage({
            type: "tracey_action",
            payload: action,
        });
    }

    // --- Event Listeners ---

    window.addEventListener("tracey-start", () => {
        isRecording = true;
        actions = [];
        console.log("[Tracey] 🔴 Recording started");
    });

    window.addEventListener("tracey-stop", () => {
        isRecording = false;
        console.log("[Tracey] 🟢 Recording stopped");
        console.log("[Tracey] Final Actions:", actions);

        // TODO: You can send summary to popup if needed
        // chrome.runtime.sendMessage({ type: "tracey_summary", payload: actions });
    });

    document.addEventListener("click", (e) => {
        if (!isRecording) return;

        const target = (e.target as HTMLElement)?.closest("button, a, input, textarea, div, span, svg");
        if (target) {
            console.log("[Tracey] 🔘 Click detected:", target);
            recordAction("click", target);
        }
    });

    document.addEventListener("input", (e) => {
        if (!isRecording) return;

        const target = e.target as HTMLInputElement | HTMLTextAreaElement;
        if (target.tagName === "INPUT" || target.tagName === "TEXTAREA") {
            console.log("[Tracey] 📝 Input detected:", target.value);
            recordAction("input", target, target.value);
        }
    });
}
