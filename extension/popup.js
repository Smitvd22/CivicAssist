const button = document.getElementById('simplifyBtn');
const statusLabel = document.getElementById('status');

async function triggerSimplify() {
  statusLabel.textContent = 'Processing...';
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (tab?.id) {
    await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: () => {
        document.dispatchEvent(new CustomEvent('civicassist:simplify'));
      }
    });
  }
';
    statusLabel.textContent = 'Simplified!';
}

button?.addEventListener('click', triggerSimplify);
