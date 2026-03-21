/**
 * MITRA Popup Script
 * Handles API key save/clear and status display.
 */

const apiKeyInput = document.getElementById("api-key-input");
const saveBtn     = document.getElementById("save-btn");
const clearBtn    = document.getElementById("clear-btn");
const statusBadge = document.getElementById("status-badge");
const statusText  = document.getElementById("status-text");
const toggleVis   = document.getElementById("toggle-vis");
const toast       = document.getElementById("toast");

let toastTimer = null;

// ── Load saved key on open ───────────────────────────────────────────────────
document.addEventListener("DOMContentLoaded", () => {
  chrome.storage.sync.get(["mitraApiKey"], (result) => {
    if (result.mitraApiKey) {
      apiKeyInput.value = result.mitraApiKey;
      setStatus(true);
    } else {
      setStatus(false);
    }
  });
});

// ── Save Key ─────────────────────────────────────────────────────────────────
saveBtn.addEventListener("click", () => {
  const key = apiKeyInput.value.trim();

  if (!key) {
    showToast("Please enter your API key first.", "error");
    apiKeyInput.focus();
    return;
  }

  if (!key.startsWith("gsk_")) {
    showToast("This doesn't look like a valid Groq API key.", "error");
    return;
  }

  chrome.storage.sync.set({ mitraApiKey: key }, () => {
    if (chrome.runtime.lastError) {
      showToast("Failed to save. Please try again.", "error");
    } else {
      setStatus(true);
      showToast("✅ API key saved successfully!", "success");
    }
  });
});

// ── Clear Key ─────────────────────────────────────────────────────────────────
clearBtn.addEventListener("click", () => {
  chrome.storage.sync.remove(["mitraApiKey"], () => {
    apiKeyInput.value = "";
    setStatus(false);
    showToast("🗑 API key cleared.", "info");
  });
});

// ── Toggle Visibility ─────────────────────────────────────────────────────────
toggleVis.addEventListener("click", () => {
  if (apiKeyInput.type === "password") {
    apiKeyInput.type = "text";
    toggleVis.textContent = "🙈";
  } else {
    apiKeyInput.type = "password";
    toggleVis.textContent = "👁";
  }
});

// ── Submit on Enter ───────────────────────────────────────────────────────────
apiKeyInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") saveBtn.click();
});

// ── Status Badge Helper ───────────────────────────────────────────────────────
function setStatus(isConfigured) {
  if (isConfigured) {
    statusBadge.className = "status-badge status-ok";
    statusText.textContent = "API key configured — MITRA is ready!";
  } else {
    statusBadge.className = "status-badge status-missing";
    statusText.textContent = "API key not configured";
  }
}

// ── Toast Helper ──────────────────────────────────────────────────────────────
function showToast(msg, type = "info") {
  clearTimeout(toastTimer);
  toast.textContent = msg;
  toast.className = `show toast-${type}`;

  toastTimer = setTimeout(() => {
    toast.classList.remove("show");
  }, 3000);
}
  