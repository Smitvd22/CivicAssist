/**
 * MITRA Popup Script
 * Email/password login via Supabase Auth → auto-fetch profile
 * Groq API key is hardcoded in background.js — no user config needed.
 */

// ─── Hardcoded Supabase Config ────────────────────────────────────────────────
const SUPABASE_URL  = "https://erxhvjzcjzxvjqfgxone.supabase.co";
const SUPABASE_ANON = "sb_publishable_6MpejPfkX5FF2_3KIv9shw_gFuGVb3z";

// ─── DOM refs ─────────────────────────────────────────────────────────────────
const loginSection     = document.getElementById("login-section");
const loggedinSection  = document.getElementById("loggedin-section");
const loginEmail       = document.getElementById("login-email");
const loginPassword    = document.getElementById("login-password");
const loginBtn         = document.getElementById("login-btn");
const togglePwd        = document.getElementById("toggle-pwd");
const connBadge        = document.getElementById("conn-status-badge");
const userEmailDisplay = document.getElementById("user-email-display");
const profileDataList  = document.getElementById("profile-data-list");
const syncTimeEl       = document.getElementById("sync-time");
const refreshBtn       = document.getElementById("refresh-btn");
const logoutBtn        = document.getElementById("logout-btn");
const toast            = document.getElementById("toast");

let toastTimer = null;

// ─── Init ─────────────────────────────────────────────────────────────────────
document.addEventListener("DOMContentLoaded", () => {
  chrome.storage.sync.get(
    ["mitraAuth", "mitraProfile", "mitraSyncTime"],
    (result) => {
      if (result.mitraAuth && result.mitraAuth.access_token) {
        showLoggedIn(result.mitraAuth.email);
        if (result.mitraProfile) {
          showProfile(result.mitraProfile, result.mitraSyncTime);
        }
      } else {
        showLoggedOut();
      }
    }
  );
});

// ─── Password toggle ─────────────────────────────────────────────────────────
togglePwd.addEventListener("click", () => {
  loginPassword.type = loginPassword.type === "password" ? "text" : "password";
  togglePwd.textContent = loginPassword.type === "password" ? "👁" : "🙈";
});
loginPassword.addEventListener("keydown", e => { if (e.key === "Enter") loginBtn.click(); });

// ─── Login ────────────────────────────────────────────────────────────────────
loginBtn.addEventListener("click", async () => {
  const email    = loginEmail.value.trim();
  const password = loginPassword.value;

  if (!email || !password) {
    showToast("Enter both email and password.", "error"); return;
  }

  loginBtn.disabled = true;
  loginBtn.textContent = "⏳ Logging in...";
  showToast("Authenticating…", "info");

  try {
    // 1) Authenticate via Supabase Auth REST API
    const authRes = await fetch(
      `${SUPABASE_URL}/auth/v1/token?grant_type=password`,
      {
        method: "POST",
        headers: {
          "apikey":       SUPABASE_ANON,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      }
    );

    if (!authRes.ok) {
      const errBody = await authRes.json().catch(() => ({}));
      const errMsg  = errBody.error_description || errBody.msg || errBody.error || `HTTP ${authRes.status}`;
      throw new Error(errMsg);
    }

    const authData    = await authRes.json();
    const accessToken = authData.access_token;
    const userId      = authData.user?.id;

    if (!accessToken || !userId) {
      throw new Error("Login succeeded but no session returned.");
    }

    // 2) Fetch profile from profiles table
    const profileRes = await fetch(
      `${SUPABASE_URL}/rest/v1/profiles?id=eq.${encodeURIComponent(userId)}&select=*`,
      {
        headers: {
          "apikey":        SUPABASE_ANON,
          "Authorization": `Bearer ${accessToken}`,
          "Content-Type":  "application/json",
        },
      }
    );

    if (!profileRes.ok) {
      const body = await profileRes.json().catch(() => ({}));
      throw new Error(body.message || `Profile fetch failed: HTTP ${profileRes.status}`);
    }

    const rows = await profileRes.json();
    if (!Array.isArray(rows) || rows.length === 0) {
      throw new Error("No profile row found for your account in the 'profiles' table.");
    }

    const profile  = rows[0];
    const syncedAt = new Date().toISOString();

    // 3) Persist auth session + profile
    chrome.storage.sync.set({
      mitraAuth:     { access_token: accessToken, email, userId },
      mitraProfile:  profile,
      mitraSyncTime: syncedAt,
    }, () => {
      showToast("✅ Logged in & profile loaded!", "success");
      showLoggedIn(email);
      showProfile(profile, syncedAt);
      loginPassword.value = "";
    });

  } catch (err) {
    showToast("❌ " + err.message, "error");
    connBadge.className = "conn-missing conn-status-badge";
    connBadge.textContent = "❌ " + err.message;
  } finally {
    loginBtn.disabled = false;
    loginBtn.textContent = "🔑 Login";
  }
});

// ─── Refresh Profile ──────────────────────────────────────────────────────────
refreshBtn.addEventListener("click", async () => {
  refreshBtn.disabled = true;
  refreshBtn.textContent = "⏳ Refreshing...";

  try {
    const result = await new Promise(resolve =>
      chrome.storage.sync.get(["mitraAuth"], resolve)
    );

    if (!result.mitraAuth?.access_token) {
      throw new Error("Not logged in. Please login again.");
    }

    const { access_token, userId } = result.mitraAuth;

    const profileRes = await fetch(
      `${SUPABASE_URL}/rest/v1/profiles?id=eq.${encodeURIComponent(userId)}&select=*`,
      {
        headers: {
          "apikey":        SUPABASE_ANON,
          "Authorization": `Bearer ${access_token}`,
          "Content-Type":  "application/json",
        },
      }
    );

    if (!profileRes.ok) {
      const body = await profileRes.json().catch(() => ({}));
      throw new Error(body.message || `HTTP ${profileRes.status}`);
    }

    const rows = await profileRes.json();
    if (!Array.isArray(rows) || rows.length === 0) {
      throw new Error("No profile found.");
    }

    const profile  = rows[0];
    const syncedAt = new Date().toISOString();

    chrome.storage.sync.set({ mitraProfile: profile, mitraSyncTime: syncedAt }, () => {
      showToast("✅ Profile refreshed!", "success");
      showProfile(profile, syncedAt);
    });

  } catch (err) {
    showToast("❌ " + err.message, "error");
  } finally {
    refreshBtn.disabled = false;
    refreshBtn.textContent = "🔄 Refresh Profile";
  }
});

// ─── Logout ──────────────────────────────────────────────────────────────────
logoutBtn.addEventListener("click", () => {
  chrome.storage.sync.remove(
    ["mitraAuth", "mitraProfile", "mitraSyncTime"],
    () => {
      showLoggedOut();
      profileDataList.innerHTML = "";
      showToast("🚪 Logged out.", "info");
    }
  );
});

// ─── UI State Helpers ─────────────────────────────────────────────────────────
function showLoggedIn(email) {
  loginSection.style.display    = "none";
  loggedinSection.style.display = "flex";
  loggedinSection.style.flexDirection = "column";
  loggedinSection.style.gap = "13px";
  userEmailDisplay.textContent  = email;
  connBadge.className   = "conn-ok conn-status-badge";
  connBadge.textContent = `✅ Logged in as ${email}`;
}

function showLoggedOut() {
  loginSection.style.display    = "flex";
  loginSection.style.flexDirection = "column";
  loginSection.style.gap = "13px";
  loggedinSection.style.display = "none";
  connBadge.className   = "conn-missing conn-status-badge";
  connBadge.textContent = "🔒 Not logged in";
}

// ─── Display synced profile (read-only) ───────────────────────────────────────
function showProfile(profile, syncedAt) {
  profileDataList.innerHTML = "";

  Object.entries(profile)
    .filter(([k]) => k !== "id")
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
}

// ─── Helpers ─────────────────────────────────────────────────────────────────
function showToast(msg, type = "info") {
  clearTimeout(toastTimer);
  toast.textContent = msg;
  toast.className = `show toast-${type}`;
  toastTimer = setTimeout(() => toast.classList.remove("show"), 3200);
}

function escKey(k) {
  return k.replace(/_/g, " ").replace(/\b\w/g, l => l.toUpperCase());
}

function escHtml(str) {
  return str.replace(/&/g, "&amp;").replace(/<'/g, "&lt;").replace(/>/g, "&gt;");
}
