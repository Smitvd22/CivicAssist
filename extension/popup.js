/**
 * MITRA Popup Script
 * Settings: Groq API key management
 * Profile: Supabase connection → auto-fetch profile (read-only display)
 */

// ─── DOM refs ─────────────────────────────────────────────────────────────────
const apiKeyInput = document.getElementById("api-key-input");
const saveBtn     = document.getElementById("save-btn");
const clearBtn    = document.getElementById("clear-btn");
const statusBadge = document.getElementById("status-badge");
const statusText  = document.getElementById("status-text");
const toggleVis   = document.getElementById("toggle-vis");
const toast       = document.getElementById("toast");

const sbUrl      = document.getElementById("sb-url");
const sbAnonKey  = document.getElementById("sb-anon-key");
const sbUserId   = document.getElementById("sb-user-id");
const syncBtn    = document.getElementById("sync-btn");
const unsyncBtn  = document.getElementById("unsync-btn");
const toggleSb   = document.getElementById("toggle-sb");
const connBadge  = document.getElementById("conn-status-badge");
const profileDisplay = document.getElementById("profile-display");
const profileDataList = document.getElementById("profile-data-list");
const syncTimeEl = document.getElementById("sync-time");

let toastTimer = null;

// ─── Tab switching ─────────────────────────────────────────────────────────────
document.querySelectorAll(".tab-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".tab-btn").forEach(b => b.classList.remove("active"));
    document.querySelectorAll(".tab-panel").forEach(p => p.classList.remove("active"));
    btn.classList.add("active");
    document.getElementById(`tab-${btn.dataset.tab}`).classList.add("active");
  });
});

// ─── Init ─────────────────────────────────────────────────────────────────────
document.addEventListener("DOMContentLoaded", () => {
  chrome.storage.sync.get(["mitraApiKey", "mitraSupabase", "mitraProfile", "mitraSyncTime"], (result) => {
    // API key
    if (result.mitraApiKey) { apiKeyInput.value = result.mitraApiKey; setStatus(true); }
    else setStatus(false);

    // Supabase credentials
    if (result.mitraSupabase) {
      sbUrl.value     = result.mitraSupabase.url     || "";
      sbAnonKey.value = result.mitraSupabase.anonKey || "";
      sbUserId.value  = result.mitraSupabase.userId  || "";
    }

    // Synced profile
    if (result.mitraProfile) {
      showProfile(result.mitraProfile, result.mitraSyncTime);
    }
  });
});

// ─── Settings: Save Key ────────────────────────────────────────────────────────
saveBtn.addEventListener("click", () => {
  const key = apiKeyInput.value.trim();
  if (!key) { showToast("Please enter your API key first.", "error"); apiKeyInput.focus(); return; }
  if (!key.startsWith("gsk_")) { showToast("Doesn't look like a valid Groq API key.", "error"); return; }

  chrome.storage.sync.set({ mitraApiKey: key }, () => {
    if (chrome.runtime.lastError) showToast("Failed to save. Try again.", "error");
    else { setStatus(true); showToast("✅ API key saved!", "success"); }
  });
});

clearBtn.addEventListener("click", () => {
  chrome.storage.sync.remove(["mitraApiKey"], () => {
    apiKeyInput.value = ""; setStatus(false); showToast("🗑 Key cleared.", "info");
  });
});

toggleVis.addEventListener("click", () => {
  apiKeyInput.type = apiKeyInput.type === "password" ? "text" : "password";
  toggleVis.textContent = apiKeyInput.type === "password" ? "👁" : "🙈";
});
apiKeyInput.addEventListener("keydown", e => { if (e.key === "Enter") saveBtn.click(); });

// ─── Supabase toggle visibility ───────────────────────────────────────────────
toggleSb.addEventListener("click", () => {
  sbAnonKey.type = sbAnonKey.type === "password" ? "text" : "password";
  toggleSb.textContent = sbAnonKey.type === "password" ? "👁" : "🙈";
});

// ─── Supabase: Sync Profile ───────────────────────────────────────────────────
syncBtn.addEventListener("click", async () => {
  const url    = sbUrl.value.trim().replace(/\/$/, "");
  const key    = sbAnonKey.value.trim();
  const userId = sbUserId.value.trim();

  if (!url || !key || !userId) {
    showToast("Fill in all three Supabase fields.", "error"); return;
  }

  syncBtn.disabled = true;
  syncBtn.textContent = "⏳ Syncing...";
  showToast("Connecting to Supabase…", "info");

  try {
    // Fetch one row from the profiles table matching this user's id
    const response = await fetch(
      `${url}/rest/v1/profiles?id=eq.${encodeURIComponent(userId)}&select=*`,
      {
        headers: {
          "apikey":        key,
          "Authorization": `Bearer ${key}`,
          "Content-Type":  "application/json",
        },
      }
    );

    if (!response.ok) {
      const body = await response.json().catch(() => ({}));
      throw new Error(body.message || `HTTP ${response.status}`);
    }

    const rows = await response.json();
    if (!Array.isArray(rows) || rows.length === 0) {
      throw new Error("No row found for this User ID in the profiles table.");
    }

    const profile   = rows[0];
    const syncedAt  = new Date().toISOString();

    // Persist credentials + profile in storage
    chrome.storage.sync.set({
      mitraSupabase: { url, anonKey: key, userId },
      mitraProfile:  profile,
      mitraSyncTime: syncedAt,
    }, () => {
      showToast("✅ Profile synced from Supabase!", "success");
      showProfile(profile, syncedAt);
    });

  } catch (err) {
    showToast("❌ " + err.message, "error");
    connBadge.className = "conn-missing conn-status-badge";
    connBadge.textContent = "❌ " + err.message;
  } finally {
    syncBtn.disabled = false;
    syncBtn.textContent = "🔄 Sync Profile";
  }
});

// ─── Supabase: Disconnect ────────────────────────────────────────────────────
unsyncBtn.addEventListener("click", () => {
  chrome.storage.sync.remove(["mitraSupabase", "mitraProfile", "mitraSyncTime"], () => {
    sbUrl.value = ""; sbAnonKey.value = ""; sbUserId.value = "";
    profileDisplay.style.display = "none";
    profileDataList.innerHTML = "";
    connBadge.className = "conn-missing conn-status-badge";
    connBadge.textContent = "🔌 Not connected to Supabase";
    showToast("🗑 Supabase connection removed.", "info");
  });
});

// ─── Display synced profile (read-only) ───────────────────────────────────────
function showProfile(profile, syncedAt) {
  profileDisplay.style.display = "block";
  profileDataList.innerHTML = "";

  // Show all non-null, non-id columns
  Object.entries(profile)
    .filter(([k]) => k !== "id")  // hide uuid
    .forEach(([key, val]) => {
      if (val === null || val === undefined || val === "") return;
      const row = document.createElement("div");
      row.className = "profile-data-row";
      row.innerHTML = `
        <span class="profile-data-key">${escKey(key)}</span>
        <span class="profile-data-val">${escHtml(String(val))}</span>`;
      profileDataList.appendChild(row);
    });

  if (syncedAt) {
    const d = new Date(syncedAt);
    syncTimeEl.textContent = d.toLocaleString();
  }

  connBadge.className = "conn-ok conn-status-badge";
  connBadge.textContent = `✅ Connected — ${Object.keys(profile).length} fields loaded`;
}

// ─── Helpers ─────────────────────────────────────────────────────────────────
function setStatus(configured) {
  if (configured) {
    statusBadge.className = "status-badge status-ok";
    statusText.textContent = "API key configured — MITRA is ready!";
  } else {
    statusBadge.className = "status-badge status-missing";
    statusText.textContent = "API key not configured";
  }
}

function showToast(msg, type = "info") {
  clearTimeout(toastTimer);
  toast.textContent = msg;
  toast.className = `show toast-${type}`;
  toastTimer = setTimeout(() => toast.classList.remove("show"), 3200);
}

// Make column key human-readable: "income_source" → "Income Source"
function escKey(k) {
  return k.replace(/_/g, " ").replace(/\b\w/g, l => l.toUpperCase());
}

function escHtml(str) {
  return str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}
