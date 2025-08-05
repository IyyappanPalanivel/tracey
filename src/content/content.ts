// content.ts

if (!(window as any).__TRACEY_ALREADY_INJECTED__) {
  (window as any).__TRACEY_ALREADY_INJECTED__ = true;

  console.log("[Tracey] Content script injected ✅");

  let isRecording = false;
  let actions: TraceyAction[] = [];

  interface TraceyAction {
    type: 'click' | 'input';
    selector: string;
    name: string | null;
    value?: string | null;
    description: string;
    timestamp: string;
  }

  function getSelector(element: HTMLElement | null): string {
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
      if (label) return (label as HTMLElement).innerText.trim();
    }

    const parentLabel = el.closest('label');
    if (parentLabel) return parentLabel.innerText.trim();

    return null;
  }

  function friendlyName(element: HTMLElement | null): string | null {
    if (!element) return null;

    const label = findLabelForElement(element);
    const placeholder = element.getAttribute?.('placeholder');
    const ariaLabel = element.getAttribute?.('aria-label');
    const alt = element.getAttribute?.('alt');
    const title = element.getAttribute?.('title');
    const text = element.innerText?.trim();

    return (
      label ||
      placeholder ||
      ariaLabel ||
      alt ||
      title ||
      (text && text.length > 0 ? text.slice(0, 80) : null) ||
      null
    );
  }

  function describeAction(action: { type: string; name: string | null; value?: string | null }): string {
    const { type, name, value } = action;

    if (type === 'click') {
      return name ? `Click "${name}"` : `Click element`;
    }

    if (type === 'input') {
      return name ? `Enter "${value}" into ${name}` : `Enter "${value}"`;
    }

    return `${type} on ${name}`;
  }

  function recordAction(type: 'click' | 'input', element: HTMLElement, value: string | null = null): void {
    const selector = getSelector(element);
    const name = friendlyName(element);
    const description = describeAction({ type, name, value });

    const action: TraceyAction = {
      type,
      selector,
      name,
      value,
      description,
      timestamp: new Date().toISOString(),
    };

    actions.push(action);

    console.log(`[Tracey] ${description}`);
    console.log(`[Tracey] Selector: ${selector}`);
    if (value) console.log(`[Tracey] Value: ${value}`);

    chrome.runtime.sendMessage({ type: 'tracey_action', payload: action });
  }

  // Recording control
  window.addEventListener('tracey-start', () => {
    isRecording = true;
    actions = [];
    console.log('[Tracey] 🔴 Recording started');
  });

  window.addEventListener('tracey-stop', () => {
    isRecording = false;
    console.log('[Tracey] 🟢 Recording stopped');
    console.log('[Tracey] Final actions:', actions);

    // TODO: Send full summary if needed
    // chrome.runtime.sendMessage({ type: "tracey_summary", payload: actions });
  });

  // Track Clicks
  document.addEventListener('click', (e: MouseEvent) => {
    if (!isRecording) return;

    const target = (e.target as HTMLElement)?.closest('button, a, input, textarea, div, span, svg') as HTMLElement;
    if (target) {
      console.log('[Tracey] Click detected:', target);
      recordAction('click', target);
    }
  });

  // Track Inputs
  document.addEventListener('input', (e: Event) => {
    if (!isRecording) return;

    const target = e.target as HTMLInputElement | HTMLTextAreaElement;
    if (target?.tagName === 'INPUT' || target?.tagName === 'TEXTAREA') {
      console.log('[Tracey] Input detected:', target.value);
      recordAction('input', target, target.value);
    }
  });
}
