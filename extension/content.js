/**
 * MITRA Policy Simplifier — Content Script
 *
 * Key behaviours:
 *  • English only by default.
 *  • When user switches to HI, full Hindi explanation is fetched.
 *  • Each language's response is cached — switching back never hits the API again.
 *  • Per-card 🔊 Listen buttons (Web Speech API).
 *  • Language selector (EN | HI) in panel header.
 *  • Follow-up conversation is per-language (separate history + cache).
 */

(function () {
  "use strict";

  // ─── State ────────────────────────────────────────────────────────────────
  const state = {
    selectedText: "",
    language: "en-US",          // active language: "en-US" | "hi-IN"

    // Per-language cache: stores the raw LLM data so we never re-fetch
    cache: { "en-US": null, "hi-IN": null },

    // Per-language conversation history for follow-up turns
    history: { "en-US": [], "hi-IN": [] },

    isLoading: false,
    panelOpen: false,
  };

  let activeTTSBtn = null;   // card listen-button currently speaking
  let triggerBtn   = null;
  let panel        = null;
  let panelContent = null;
  let actionBar    = null;

  // ─── Init ─────────────────────────────────────────────────────────────────
  init();

  function init() {
    injectPanel();
    document.addEventListener("mouseup", onMouseUp);
    document.addEventListener("keydown", e => {
      if (e.key === "Escape") { removeTriggerBtn(); if (state.panelOpen) closePanel(); }
    });
  }

  // ─── Text Selection Detection ─────────────────────────────────────────────
  function onMouseUp(e) {
    if (panel && panel.contains(e.target)) return;
    setTimeout(() => {
      const text = (window.getSelection()?.toString() || "").trim();
      if (text.length < 20) { removeTriggerBtn(); return; }
      state.selectedText = text;
      showTriggerBtn(e.clientX, e.clientY);
    }, 10);
  }

  // ─── Floating Trigger Button ──────────────────────────────────────────────
  function showTriggerBtn(x, y) {
    removeTriggerBtn();
    triggerBtn = document.createElement("button");
    triggerBtn.id = "mitra-trigger-btn";
    triggerBtn.innerHTML = `<span class="mitra-btn-icon">✨</span> Explain with MITRA`;

    const btnW = 190, btnH = 38;
    let top  = y - btnH - 12;
    let left = x - btnW / 2;
    if (left < 8) left = 8;
    if (left + btnW > window.innerWidth - 8) left = window.innerWidth - btnW - 8;
    if (top < 8) top = y + 16;
    if (top + btnH > window.innerHeight - 8) top = y - btnH - 12;

    // Inline !important beats any host-page CSS reset on position/z-index
    triggerBtn.style.cssText = [
      "position: fixed",
      `top: ${top}px`,
      `left: ${left}px`,
      "z-index: 2147483647",
      "pointer-events: all",
    ].join(" !important; ") + " !important";

    triggerBtn.addEventListener("click", onTriggerClick);
    document.body.appendChild(triggerBtn);
    triggerBtn._timeout = setTimeout(removeTriggerBtn, 6000);
  }

  function removeTriggerBtn() {
    if (triggerBtn) { triggerBtn.remove(); triggerBtn = null; }
  }

  async function onTriggerClick() {
    removeTriggerBtn();
    // Reset cache + history when user selects NEW text
    state.cache   = { "en-US": null, "hi-IN": null };
    state.history = { "en-US": [], "hi-IN": [] };
    state.language = "en-US";
    syncLangSelector();
    openPanel();
    await requestSimplification(state.selectedText);
  }

  // ─── Panel Injection ──────────────────────────────────────────────────────
  function injectPanel() {
    panel = document.createElement("div");
    panel.id = "mitra-panel";

    panel.innerHTML = `
      <div id="mitra-panel-header">
        <div class="mitra-logo">
          <div class="mitra-logo-icon">M</div>
          <div class="mitra-logo-text">
            <span class="mitra-logo-name">MITRA</span>
            <span class="mitra-logo-tagline">Policy Simplifier</span>
          </div>
        </div>
        <div class="mitra-header-actions">
          <div class="mitra-lang-select" id="mitra-lang-select" title="Switch explanation language">
            <button class="mitra-lang-opt mitra-lang-opt-active" data-lang="en-US">EN</button>
            <button class="mitra-lang-opt" data-lang="hi-IN">HI</button>
          </div>
          <button class="mitra-icon-btn" id="mitra-clear-btn" title="New explanation">🔄</button>
          <button class="mitra-icon-btn" id="mitra-close-btn" title="Close">✕</button>
        </div>
      </div>

      <div id="mitra-panel-content">${renderEmptyState()}</div>

      <div id="mitra-action-bar" style="display:none">
        <div class="mitra-action-grid" id="mitra-followup-grid">
          <button class="mitra-action-btn" data-action="explain_more">
            <span class="mitra-action-btn-icon">📖</span> Explain more
          </button>
          <button class="mitra-action-btn" data-action="give_example">
            <span class="mitra-action-btn-icon">💡</span> Give example
          </button>
          <button class="mitra-action-btn" data-action="what_next">
            <span class="mitra-action-btn-icon">➡️</span> What should I do?
          </button>
          <button class="mitra-action-btn" data-action="simplify_further">
            <span class="mitra-action-btn-icon">🔤</span> Simplify further
          </button>
        </div>
        <!-- Custom freeform prompt input -->
        <div class="mitra-custom-prompt-row">
          <input
            type="text"
            class="mitra-custom-input"
            id="mitra-custom-input"
            placeholder="Ask anything about this policy..."
            maxlength="300"
          />
          <button class="mitra-custom-send-btn" id="mitra-custom-send-btn" title="Send">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>
          </button>
        </div>
      </div>
    `;

    document.body.appendChild(panel);
    panelContent = panel.querySelector("#mitra-panel-content");
    actionBar    = panel.querySelector("#mitra-action-bar");

    panel.querySelector("#mitra-close-btn").addEventListener("click", closePanel);
    panel.querySelector("#mitra-clear-btn").addEventListener("click", fullReset);

    // Language selector — serve from cache or fetch
    panel.querySelector("#mitra-lang-select").addEventListener("click", async e => {
      const btn = e.target.closest(".mitra-lang-opt");
      if (!btn || btn.dataset.lang === state.language || state.isLoading) return;

      state.language = btn.dataset.lang;
      syncLangSelector();
      stopAllTTS();

      if (!state.selectedText) return;  // nothing selected yet

      if (state.cache[state.language]) {
        // ✅ Cache hit — re-render instantly, no API call
        await renderExplanationCards(state.cache[state.language], false);
        actionBar.style.display = "block";
        setFollowupButtonsDisabled(false);
      } else {
        // ❌ Cache miss — fetch explanation in the new language
        await requestSimplification(state.selectedText);
      }
    });

    panel.querySelector("#mitra-followup-grid").addEventListener("click", e => {
      const btn = e.target.closest(".mitra-action-btn");
      if (btn && !btn.disabled) onFollowupClick(btn.dataset.action);
    });

    // Custom prompt — submit on button click or Enter key
    const customInput   = panel.querySelector("#mitra-custom-input");
    const customSendBtn = panel.querySelector("#mitra-custom-send-btn");

    const submitCustom = () => {
      const text = customInput.value.trim();
      if (!text || state.isLoading) return;
      customInput.value = "";
      onCustomFollowup(text);
    };

    customSendBtn.addEventListener("click", submitCustom);
    customInput.addEventListener("keydown", e => { if (e.key === "Enter") submitCustom(); });

    makeDraggable(panel, panel.querySelector("#mitra-panel-header"));
  }

  function syncLangSelector() {
    panel.querySelectorAll(".mitra-lang-opt").forEach(b => {
      b.classList.toggle("mitra-lang-opt-active", b.dataset.lang === state.language);
    });
  }

  // ─── Panel Open / Close / Reset ───────────────────────────────────────────
  function openPanel() {
    state.panelOpen = true;
    panel.classList.add("mitra-panel-open");
  }

  function closePanel() {
    state.panelOpen = false;
    panel.classList.remove("mitra-panel-open");
    stopAllTTS();
    stopVoiceSession();
    showLangSelector(true);
  }

  function showLangSelector(show) {
    const ls = panel.querySelector("#mitra-lang-select");
    if (ls) ls.style.display = show ? "" : "none";
  }

  function fullReset() {
    stopAllTTS();
    stopVoiceSession();
    state.cache      = { "en-US": null, "hi-IN": null };
    state.history    = { "en-US": [], "hi-IN": [] };
    state.selectedText = "";
    state.isLoading  = false;
    state.language   = "en-US";
    syncLangSelector();
    showLangSelector(true);
    panelContent.innerHTML = renderEmptyState();
    actionBar.style.display = "none";
    setFollowupButtonsDisabled(false);
  }

  // ─── Simplification API ───────────────────────────────────────────────────
  async function requestSimplification(text) {
    if (state.isLoading) return;
    state.isLoading = true;
    stopAllTTS();

    // Clear panel and show loading
    panelContent.innerHTML = "";
    showSelectedPreview(text);
    showLoadingState();

    const response = await sendToBackground({
      type: "SIMPLIFY",
      selectedText: text,
      conversationHistory: state.history[state.language],
      language: state.language,
    });

    state.isLoading = false;

    if (response.error) { showError(response.error); return; }

    // Store in per-language cache and conversation history
    state.cache[state.language] = response.data;
    state.history[state.language].push(response.userTurn, response.assistantTurn);

    await renderExplanationCards(response.data, true);
    actionBar.style.display = "block";
    setFollowupButtonsDisabled(false);
    panelContent.scrollTop = panelContent.scrollHeight;
  }

  // ─── Render explanation cards (called from API response OR cache hit) ─────
  /**
   * @param {object} data      - LLM response data
   * @param {boolean} animated - true = step-by-step reveal, false = instant
   */
  async function renderExplanationCards(data, animated = true) {
    const delay = animated ? 600 : 0;
    const lang  = state.language;
    const T     = cardTitles(lang);  // localised card titles

    // Clear everything except the selected-text preview (first child)
    const firstChild = panelContent.firstElementChild;
    panelContent.innerHTML = "";
    if (firstChild) panelContent.appendChild(firstChild);  // re-attach preview
    else showSelectedPreview(state.selectedText);

    if (data.originalTopic) showTopicBadge(data.originalTopic);

    await wait(animated ? 100 : 0);
    appendCard("mitra-card-summary", "📋", T.summary,
      `<p class="mitra-card-body">${escHtml(data.summary)}</p>`,
      data.summary, lang);

    await wait(delay);
    if (data.keyPoints?.length) {
      appendCard("mitra-card-keys", "🔑", T.keyPoints,
        `<ul class="mitra-bullet-list">${data.keyPoints.map(p => `<li>${escHtml(p)}</li>`).join("")}</ul>`,
        data.keyPoints.join(". "), lang);
    }

    await wait(delay);
    if (data.whatItMeansForYou) {
      appendCard("mitra-card-means", "👤", T.means,
        `<p class="mitra-card-body">${escHtml(data.whatItMeansForYou)}</p>`,
        data.whatItMeansForYou, lang);
    }

    await wait(delay);
    if (data.example) {
      appendCard("mitra-card-example", "🌟", T.example,
        `<p class="mitra-card-body">${escHtml(data.example)}</p>`,
        data.example, lang);
    }

    panelContent.scrollTop = panelContent.scrollHeight;
  }

  // Localised card section titles
  function cardTitles(lang) {
    if (lang === "hi-IN") return {
      summary:   "सरल सारांश",
      keyPoints: "मुख्य बिंदु",
      means:     "आपके लिए क्या मायने रखता है",
      example:   "वास्तविक जीवन का उदाहरण",
    };
    return {
      summary:   "Simple Summary",
      keyPoints: "Key Points",
      means:     "What This Means for You",
      example:   "Real-Life Example",
    };
  }

  // ─── Follow-up API ────────────────────────────────────────────────────────
  async function onFollowupClick(action) {
    if (state.isLoading) return;
    state.isLoading = true;
    setFollowupButtonsDisabled(true);
    appendLoadingBubble();

    const response = await sendToBackground({
      type: "FOLLOWUP",
      action,
      context: state.selectedText,
      conversationHistory: state.history[state.language],
      language: state.language,
    });

    removeLoadingBubble();
    state.isLoading = false;
    setFollowupButtonsDisabled(false);

    if (response.error) { appendErrorBubble(response.error); return; }

    // Append to per-language history
    state.history[state.language].push(response.userTurn, response.assistantTurn);
    renderFollowupCard(action, response.data);
    panelContent.scrollTop = panelContent.scrollHeight;
  }

  function renderFollowupCard(action, data) {
    const lang = state.language;
    const labels = {
      explain_more:     ["📖", lang === "hi-IN" ? "विस्तृत व्याख्या"  : "Deeper Explanation"],
      give_example:     ["💡", lang === "hi-IN" ? "उदाहरण"            : "Examples"],
      what_next:        ["➡️", lang === "hi-IN" ? "आपको क्या करना चाहिए" : "What You Should Do"],
      simplify_further: ["🔤", lang === "hi-IN" ? "और सरल व्याख्या"  : "Simpler Explanation"],
    };
    const [emoji, title] = labels[action] || ["💬", "Response"];

    let bodyHtml  = "";
    let plainText = "";

    if (data.steps?.length) {
      plainText = (data.response || "") + ". " + data.steps.join(". ");
      bodyHtml  = `<p class="mitra-card-body" style="margin-bottom:10px">${escHtml(data.response)}</p>
                   <ol class="mitra-steps-list">${data.steps.map(s => `<li>${escHtml(s)}</li>`).join("")}</ol>`;
    } else if (data.examples?.length) {
      plainText = (data.response || "") + ". " + data.examples.join(". ");
      bodyHtml  = `<p class="mitra-card-body" style="margin-bottom:10px">${escHtml(data.response)}</p>
                   <ul class="mitra-bullet-list">${data.examples.map(x => `<li>${escHtml(x)}</li>`).join("")}</ul>`;
    } else {
      plainText = data.response || JSON.stringify(data);
      bodyHtml  = `<p class="mitra-card-body">${escHtml(plainText)}</p>`;
    }

    appendCard("mitra-card-followup", emoji, title, bodyHtml, plainText, lang);
  }

  // ─── Custom Freeform Prompt ───────────────────────────────────────────────
  async function onCustomFollowup(customPrompt) {
    if (state.isLoading) return;
    state.isLoading = true;

    const sendBtn = panel.querySelector("#mitra-custom-send-btn");
    if (sendBtn) sendBtn.disabled = true;
    setFollowupButtonsDisabled(true);
    appendLoadingBubble();

    const response = await sendToBackground({
      type: "FOLLOWUP",
      action: "custom",
      customPrompt,
      context: state.selectedText,
      conversationHistory: state.history[state.language],
      language: state.language,
    });

    removeLoadingBubble();
    state.isLoading = false;
    if (sendBtn) sendBtn.disabled = false;
    setFollowupButtonsDisabled(false);

    if (response.error) { appendErrorBubble(response.error); return; }

    state.history[state.language].push(response.userTurn, response.assistantTurn);

    const data      = response.data;
    const shortTitle = customPrompt.length > 45 ? customPrompt.slice(0, 45) + "…" : customPrompt;
    const bodyText  = data.response || JSON.stringify(data);
    appendCard("mitra-card-followup", "💬", shortTitle,
      `<p class="mitra-card-body">${escHtml(bodyText)}</p>`,
      bodyText, state.language);

    panelContent.scrollTop = panelContent.scrollHeight;
  }

  // ─── Render Helpers ───────────────────────────────────────────────────────
  function renderEmptyState() {
    return `
      <div class="mitra-empty-state">
        <div class="mitra-empty-icon">📜</div>
        <div class="mitra-empty-title">MITRA is ready to help</div>
        <div class="mitra-empty-subtitle">Select any complex policy text on this page to get started.</div>
        <div class="mitra-empty-step">
          <div class="mitra-empty-step-num">1</div>
          <div class="mitra-empty-step-text">Select any text on the page</div>
        </div>
        <div class="mitra-empty-step">
          <div class="mitra-empty-step-num">2</div>
          <div class="mitra-empty-step-text">Click "✨ Explain with MITRA"</div>
        </div>
        <div class="mitra-empty-step">
          <div class="mitra-empty-step-num">3</div>
          <div class="mitra-empty-step-text">Get instant simplified explanation</div>
        </div>
      </div>`;
  }

  function showSelectedPreview(text) {
    // Avoid duplicating the preview if it already exists
    if (panelContent.querySelector(".mitra-selected-preview")) return;
    const preview = document.createElement("div");
    preview.className = "mitra-selected-preview";
    preview.innerHTML = `
      <div class="mitra-preview-label">Selected Text</div>
      <div class="mitra-preview-text">${escHtml(text)}</div>`;
    panelContent.prepend(preview);
  }

  function showTopicBadge(topic) {
    const badge = document.createElement("div");
    badge.className = "mitra-topic-badge";
    badge.innerHTML = `📌 ${escHtml(topic)}`;
    panelContent.appendChild(badge);
  }

  function showLoadingState() {
    const loader = document.createElement("div");
    loader.id = "mitra-main-loader";
    loader.className = "mitra-loading";
    loader.innerHTML = `
      <div class="mitra-loading-header">
        <div class="mitra-loading-avatar">🤖</div>
        <div class="mitra-loading-text">MITRA is reading and simplifying...</div>
      </div>
      <div class="mitra-typing-dots">
        <div class="mitra-typing-dot"></div>
        <div class="mitra-typing-dot"></div>
        <div class="mitra-typing-dot"></div>
      </div>
      <div class="mitra-skeleton"></div>
      <div class="mitra-skeleton"></div>
      <div class="mitra-skeleton"></div>
      <div class="mitra-skeleton"></div>
    `;
    panelContent.appendChild(loader);
  }

  function appendLoadingBubble() {
    const loader = document.createElement("div");
    loader.id = "mitra-inline-loader";
    loader.className = "mitra-loading";
    loader.style.padding = "0";
    loader.innerHTML = `
      <div class="mitra-loading-header">
        <div class="mitra-loading-avatar" style="width:28px;height:28px;font-size:13px">🤖</div>
        <div class="mitra-loading-text">MITRA is thinking...</div>
      </div>
      <div class="mitra-typing-dots">
        <div class="mitra-typing-dot"></div>
        <div class="mitra-typing-dot"></div>
        <div class="mitra-typing-dot"></div>
      </div>
    `;
    panelContent.appendChild(loader);
    panelContent.scrollTop = panelContent.scrollHeight;
  }

  function removeLoadingBubble() {
    panel.querySelector("#mitra-inline-loader")?.remove();
  }

  /**
   * Append a conversation card with its own 🔊 Listen button.
   * @param {string} cssClass   - card colour variant
   * @param {string} emoji
   * @param {string} title
   * @param {string} bodyHtml
   * @param {string} [plainText] - plain text for TTS
   * @param {string} [ttsLang]   - "en-US" | "hi-IN"
   */
  function appendCard(cssClass, emoji, title, bodyHtml, plainText, ttsLang) {
    const bubble = document.createElement("div");
    bubble.className = "mitra-chat-bubble";

    const listenBtnHtml = plainText
      ? `<div class="mitra-card-footer">
           <button class="mitra-card-listen-btn">🔊 Listen</button>
         </div>`
      : "";

    bubble.innerHTML = `
      <div class="mitra-card ${cssClass}">
        <div class="mitra-card-header">
          <span class="mitra-card-emoji">${emoji}</span>
          <span class="mitra-card-title">${title}</span>
        </div>
        ${bodyHtml}
        ${listenBtnHtml}
      </div>`;

    panelContent.appendChild(bubble);
    panelContent.scrollTop = panelContent.scrollHeight;

    if (plainText) {
      const listenBtn = bubble.querySelector(".mitra-card-listen-btn");
      listenBtn.addEventListener("click", () => {
        activeTTSBtn === listenBtn ? stopAllTTS() : speakCardText(plainText, ttsLang || state.language, listenBtn);
      });
    }
  }

  function appendErrorBubble(msg) {
    const err = document.createElement("div");
    err.className = "mitra-error-card mitra-chat-bubble";
    err.innerHTML = `
      <div class="mitra-error-icon">⚠️</div>
      <div class="mitra-error-title">Something went wrong</div>
      <div class="mitra-error-msg">${escHtml(msg)}</div>`;
    panelContent.appendChild(err);
    panelContent.scrollTop = panelContent.scrollHeight;
  }

  function showError(errMsg) {
    panelContent.innerHTML = "";
    const isNoKey = errMsg === "NO_API_KEY";
    panelContent.innerHTML = `
      <div class="mitra-error-card" style="margin-top:20px">
        <div class="mitra-error-icon">${isNoKey ? "🔑" : "⚠️"}</div>
        <div class="mitra-error-title">${isNoKey ? "API Key Required" : "Error"}</div>
        <div class="mitra-error-msg">${isNoKey
          ? "Please open the MITRA extension popup and enter your Groq API key."
          : escHtml(errMsg)
        }</div>
      </div>`;
  }

  function setFollowupButtonsDisabled(disabled) {
    panel.querySelectorAll(".mitra-action-btn").forEach(btn => { btn.disabled = disabled; });
  }

  // ─── Per-Card TTS ─────────────────────────────────────────────────────────
  function speakCardText(text, lang, btn) {
    stopAllTTS();
    const utterance  = new SpeechSynthesisUtterance(text);
    utterance.lang   = lang || "en-US";
    utterance.rate   = 0.95;
    utterance.pitch  = 1;

    utterance.onstart = () => {
      activeTTSBtn = btn;
      btn.innerHTML = "⏹ Stop";
      btn.classList.add("mitra-card-listen-btn-active");
    };

    const onEnd = () => {
      if (activeTTSBtn === btn) {
        btn.innerHTML = "🔊 Listen";
        btn.classList.remove("mitra-card-listen-btn-active");
        activeTTSBtn = null;
      }
    };
    utterance.onend   = onEnd;
    utterance.onerror = onEnd;
    window.speechSynthesis.speak(utterance);
  }

  function stopAllTTS() {
    window.speechSynthesis.cancel();
    if (activeTTSBtn) {
      activeTTSBtn.innerHTML = "🔊 Listen";
      activeTTSBtn.classList.remove("mitra-card-listen-btn-active");
      activeTTSBtn = null;
    }
  }

  // ─── Draggable Panel ──────────────────────────────────────────────────────
  function makeDraggable(el, handle) {
    let startX, startY;
    handle.addEventListener("mousedown", e => {
      if (e.target.closest(".mitra-icon-btn") || e.target.closest(".mitra-lang-select")) return;
      startX = e.clientX; startY = e.clientY;
      const rect = el.getBoundingClientRect();
      el.style.right = "auto";
      el.style.left  = rect.left + "px";
      el.style.top   = rect.top  + "px";
      document.addEventListener("mousemove", onDrag);
      document.addEventListener("mouseup",   stopDrag);
      e.preventDefault();
    });

    function onDrag(e) {
      const dx = e.clientX - startX, dy = e.clientY - startY;
      const newLeft = parseFloat(el.style.left) + dx;
      const newTop  = parseFloat(el.style.top)  + dy;
      el.style.left      = Math.max(0, Math.min(window.innerWidth - el.offsetWidth, newLeft)) + "px";
      el.style.top       = Math.max(0, Math.min(window.innerHeight - 100, newTop))  + "px";
      el.style.height    = "auto";
      el.style.maxHeight = `calc(100vh - ${parseFloat(el.style.top)}px)`;
      startX = e.clientX; startY = e.clientY;
    }
    function stopDrag() {
      document.removeEventListener("mousemove", onDrag);
      document.removeEventListener("mouseup",   stopDrag);
    }
  }

  // ─── Chrome Message Helper ────────────────────────────────────────────────
  function sendToBackground(message) {
    return new Promise(resolve => {
      try {
        if (!chrome.runtime?.id) {
          resolve({ error: "Extension was reloaded. Please refresh this page (Ctrl+R)." });
          return;
        }
        chrome.runtime.sendMessage(message, response => {
          if (chrome.runtime.lastError) resolve({ error: chrome.runtime.lastError.message });
          else resolve(response || { error: "No response from background" });
        });
      } catch (e) { resolve({ error: e.message }); }
    });
  }

  function wait(ms) { return new Promise(r => setTimeout(r, ms)); }

  function escHtml(str) {
    if (typeof str !== "string") return "";
    return str
      .replace(/&/g, "&amp;").replace(/</g, "&lt;")
      .replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#039;");
  }

  // ═══════════════════════════════════════════════════════════════════════
  //  FORM AUTOFILL MODULE
  // ═══════════════════════════════════════════════════════════════════════

  let formFloatBtn     = null;   // floating "Autofill with MITRA" button
  let fieldTooltip     = null;   // hover tooltip element
  let tooltipTimer     = null;
  let detectedForms    = [];     // forms found on current page

  // ── Init form features ─────────────────────────────────────────────────────
  initFormDetection();

  function initFormDetection() {
    injectFieldTooltip();
    scanAndShowFormBtn();

    // Re-scan when DOM changes (SPAs, ajax-loaded forms)
    const observer = new MutationObserver(() => {
      clearTimeout(observer._t);
      observer._t = setTimeout(scanAndShowFormBtn, 800);
    });
    observer.observe(document.body, { childList: true, subtree: true });

    // Field hover: show tooltip explaining what the field is for
    document.addEventListener("mouseover", onFieldHover);
    document.addEventListener("mouseout",  onFieldOut);
  }

  // ── Scan page for forms ────────────────────────────────────────────────────
  function scanAndShowFormBtn() {
    const forms = Array.from(document.querySelectorAll("form"));
    // Only show for forms with at least 3 interactive fields
    const eligible = forms.filter(f =>
      f.querySelectorAll("input:not([type=hidden]):not([type=submit]):not([type=button]), select, textarea").length >= 3
    );
    detectedForms = eligible;

    if (eligible.length > 0) {
      showFormFloatBtn();
    } else {
      removeFormFloatBtn();
    }
  }

  // ── Floating autofill button ───────────────────────────────────────────────
  function showFormFloatBtn() {
    if (formFloatBtn) return;
    formFloatBtn = document.createElement("button");
    formFloatBtn.id = "mitra-form-btn";
    formFloatBtn.innerHTML = `<span>📝</span> Autofill with MITRA`;
    formFloatBtn.style.cssText = [
      "position: fixed",
      "bottom: 24px",
      "left: 24px",
      "z-index: 2147483646",
      "pointer-events: all",
    ].join(" !important; ") + " !important";
    formFloatBtn.addEventListener("click", onAutofillClick);
    document.body.appendChild(formFloatBtn);
  }

  function removeFormFloatBtn() {
    if (formFloatBtn) { formFloatBtn.remove(); formFloatBtn = null; }
  }

  // ── Autofill button clicked ───────────────────────────────────────────────
  async function onAutofillClick() {
    openPanel();
    await showAutofillPanel();
  }

  // ── Collect all fillable fields from detected forms ───────────────────────
  function collectFormFields() {
    const results = [];
    detectedForms.forEach((form, fi) => {
      const inputs = form.querySelectorAll(
        "input:not([type=hidden]):not([type=submit]):not([type=button]):not([type=reset]):not([type=image]), select, textarea"
      );
      inputs.forEach((el, idx) => {
        const label = getFieldLabel(el);
        if (!label && !el.name && !el.id && !el.placeholder) return; // skip unlabelled
        results.push({
          formIndex: fi,
          fieldIndex: idx,
          tag:         el.tagName.toLowerCase(),
          type:        el.type || "",
          id:          el.id   || "",
          name:        el.name || "",
          placeholder: el.placeholder || "",
          label:       label,
          // friendly display text
          display: label || el.placeholder || el.name || el.id || `Field ${idx + 1}`,
        });
      });
    });
    return results;
  }

  // Best-effort: find the <label> associated with an input
  function getFieldLabel(el) {
    // 1. aria-label
    if (el.getAttribute("aria-label")) return el.getAttribute("aria-label");
    // 2. <label for="id">
    if (el.id) {
      const lbl = document.querySelector(`label[for="${el.id}"]`);
      if (lbl) return lbl.textContent.trim();
    }
    // 3. wrapping <label>
    const parent = el.closest("label");
    if (parent) return parent.textContent.replace(el.value, "").trim();
    // 4. preceding sibling text
    let prev = el.previousElementSibling;
    if (prev && (prev.tagName === "LABEL" || prev.tagName === "SPAN" || prev.tagName === "DIV")) {
      const t = prev.textContent.trim();
      if (t.length < 80) return t;
    }
    return "";
  }

  // ── Show autofill panel in the side panel ─────────────────────────────────
  async function showAutofillPanel() {
    state.isLoading = true;
    panelContent.innerHTML = "";
    actionBar.style.display = "none";
    showLangSelector(false);  // hide EN/HI in autofill mode

    // Header card
    const hdr = document.createElement("div");
    hdr.className = "mitra-chat-bubble";
    hdr.innerHTML = `
      <div class="mitra-card mitra-card-summary">
        <div class="mitra-card-header">
          <span class="mitra-card-emoji">📝</span>
          <span class="mitra-card-title">Form Detected</span>
        </div>
        <p class="mitra-card-body">MITRA found a form on this page. I can explain each field and autofill it with your saved profile, or fill them interactively using voice.</p>
      </div>`;
    panelContent.appendChild(hdr);

    const fields = collectFormFields();
    if (fields.length === 0) {
      const none = document.createElement("div");
      none.className = "mitra-error-card mitra-chat-bubble";
      none.innerHTML = `<div class="mitra-error-icon">🔍</div>
        <div class="mitra-error-title">No fillable fields found</div>
        <div class="mitra-error-msg">The form doesn't have recognisable fillable fields.</div>`;
      panelContent.appendChild(none);
      state.isLoading = false;
      return;
    }

    // Field list card with per-field ❓ Explain buttons
    const listCard = document.createElement("div");
    listCard.className = "mitra-chat-bubble";
    listCard.innerHTML = `
      <div class="mitra-card mitra-card-keys">
        <div class="mitra-card-header">
          <span class="mitra-card-emoji">🗂️</span>
          <span class="mitra-card-title">Fields in this form (${fields.length})</span>
        </div>
        <ul class="mitra-form-field-list" id="mitra-form-field-list">
          ${fields.map((f, i) => `
            <li class="mitra-form-field-item" data-idx="${i}">
              <div class="mitra-form-field-label">${escHtml(f.display)}</div>
              <div class="mitra-form-field-actions">
                <span class="mitra-form-field-type">${f.type || f.tag}</span>
                <button class="mitra-explain-field-btn" data-idx="${i}" title="Explain this field">❓</button>
              </div>
            </li>`).join("")}
        </ul>
      </div>`;
    panelContent.appendChild(listCard);

    // Wire up ❓ Explain buttons
    listCard.querySelectorAll(".mitra-explain-field-btn").forEach(btn => {
      btn.addEventListener("click", async () => {
        const idx = parseInt(btn.dataset.idx, 10);
        if (!isNaN(idx) && fields[idx]) await explainField(fields[idx]);
      });
    });

    // Autofill + Voice Fill buttons
    const btnCard = document.createElement("div");
    btnCard.className = "mitra-chat-bubble";
    btnCard.innerHTML = `
      <div class="mitra-card mitra-card-followup">
        <div class="mitra-card-header">
          <span class="mitra-card-emoji">🤖</span>
          <span class="mitra-card-title">Fill the form</span>
        </div>
        <p class="mitra-card-body" style="margin-bottom:12px">
          Use <b>Auto-fill</b> to instantly fill matching fields from your Supabase profile,
          or <b>Voice Fill</b> to fill each field interactively using your microphone.
        </p>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          <button class="mitra-autofill-trigger-btn" id="mitra-autofill-go">✨ Autofill Now</button>
          <button class="mitra-voice-fill-btn" id="mitra-voice-go">🎤 Voice Fill</button>
        </div>
      </div>`;
    panelContent.appendChild(btnCard);

    state.isLoading = false;
    panelContent.scrollTop = 0;

    // Wire up buttons
    panel.querySelector("#mitra-autofill-go").addEventListener("click", () => runAutofill(fields));
    panel.querySelector("#mitra-voice-go").addEventListener("click", () => startVoiceFill(fields));
  }

  // ── Explain a specific form field via Groq ────────────────────────────────
  async function explainField(field) {
    appendLoadingBubble();
    const response = await sendToBackground({
      type:       "EXPLAIN_FIELD",
      fieldLabel: field.display,
      fieldType:  field.type  || field.tag,
      fieldName:  field.name  || field.id,
      language:   state.language,
    });
    removeLoadingBubble();

    if (response.error) { appendErrorBubble(response.error); return; }

    const explanation = response.explanation || "No explanation available.";
    appendCard(
      "mitra-card-followup", "❓",
      field.display.length > 40 ? field.display.slice(0, 40) + "…" : field.display,
      `<p class="mitra-card-body">${escHtml(explanation)}</p>`,
      explanation, state.language
    );
    panelContent.scrollTop = panelContent.scrollHeight;
  }

  // ── Deterministic field-to-profile mapping ─────────────────────────────────
  // Each entry: [regex to match against label/name/id, profile key or function]
  const FIELD_MAP = [
    // Name variants
    [/\b(first.?name|fname|given.?name)\b/i,      p => (p.name || "").split(/\s+/)[0]],
    [/\b(last.?name|lname|surname|family.?name)\b/i, p => { const parts = (p.name || "").split(/\s+/); return parts.length > 1 ? parts[parts.length - 1] : ""; }],
    [/\b(middle.?name|mname)\b/i,                 p => { const parts = (p.name || "").split(/\s+/); return parts.length > 2 ? parts.slice(1, -1).join(" ") : ""; }],
    [/\b(full.?name|applicant.?name|candidate|student.?name|your.?name|legal.?name)\b/i, p => p.name || ""],
    [/\bname\b/i,                                  p => p.name || ""],  // generic "name" = full name

    // Age
    [/\b(age|years?.?old)\b/i,                     p => p.age != null ? String(p.age) : ""],

    // Gender / Sex
    [/\b(gender|sex)\b/i,                          p => p.gender || ""],

    // Income
    [/\b(monthly.?income|monthly.?salary)\b/i,     p => p.income != null ? String(Math.round(p.income / 12)) : ""],
    [/\b(income|salary|annual.?income|yearly.?income|family.?income|gross.?income)\b/i, p => p.income != null ? String(p.income) : ""],

    // State
    [/\b(state|home.?state|domicile|state.?of.?residence|permanent.?state|province)\b/i, p => p.state || ""],

    // Category
    [/\b(category|caste|reservation|social.?category|community)\b/i, p => p.category || ""],

    // Email
    [/\b(e?.?mail|email.?address|contact.?email)\b/i, p => p.email || ""],

    // Phone / Mobile
    [/\b(phone|mobile|cell|contact.?no|telephone|tel)\b/i, p => p.phone || p.mobile || ""],

    // Address
    [/\b(address|street|residence|residential.?address|current.?address|permanent.?address)\b/i, p => p.address || ""],

    // City / District
    [/\b(city|district|town|tehsil)\b/i,           p => p.city || p.district || ""],

    // Pin / Postal code
    [/\b(pin.?code|postal.?code|zip.?code|zip|pin)\b/i, p => p.pincode || p.pin || ""],

    // Country
    [/\b(country|nation|nationality)\b/i,          p => p.country || "India"],

    // DOB / Date of Birth (only if profile has dob)
    [/\b(dob|date.?of.?birth|birth.?date|birthday)\b/i, p => p.dob || p.date_of_birth || ""],

    // Father's name
    [/\b(father|father.?s?.?name|guardian)\b/i,    p => p.father_name || p.fname_father || ""],

    // Aadhaar
    [/\b(aadhaar|aadhar|uid)\b/i,                  p => p.aadhaar || ""],

    // PAN
    [/\b(pan|pan.?number|pan.?no)\b/i,             p => p.pan || ""],
  ];

  async function runAutofill(fields) {
    const btn = panel.querySelector("#mitra-autofill-go");
    if (btn) { btn.disabled = true; btn.textContent = "⏳ Filling..."; }

    // Get user profile from storage (guard against extension context invalidation)
    let profile = null;
    try {
      profile = await new Promise((resolve, reject) => {
        if (!chrome.runtime?.id) return reject(new Error("Extension context invalidated"));
        chrome.storage.sync.get(["mitraProfile"], r => {
          if (chrome.runtime.lastError) reject(new Error(chrome.runtime.lastError.message));
          else resolve(r.mitraProfile || null);
        });
      });
    } catch (e) {
      appendResultCard("error", "🔄", "Extension reloaded",
        "The MITRA extension was updated. Please refresh this page (Ctrl+R) and try again.");
      if (btn) { btn.disabled = false; btn.textContent = "✨ Autofill Now"; }
      return;
    }

    if (!profile || Object.values(profile).every(v => v === null || v === undefined || String(v).trim() === "")) {
      appendResultCard("error", "⚠️", "No profile found",
        "Please open the MITRA popup → 'Login & Profile' tab and log in first.");
      if (btn) { btn.disabled = false; btn.textContent = "✨ Autofill Now"; }
      return;
    }

    // Deterministic matching — no AI needed
    let filled = 0;

    detectedForms.forEach((form) => {
      const inputs = Array.from(form.querySelectorAll(
        "input:not([type=hidden]):not([type=submit]):not([type=button]):not([type=reset]):not([type=image]):not([type=checkbox]):not([type=radio]), select, textarea"
      ));
      inputs.forEach(el => {
        // Build a search string from label, name, id, placeholder
        const label = getFieldLabel(el);
        const haystack = [label, el.name, el.id, el.placeholder].join(" ").toLowerCase();
        if (!haystack.trim()) return;

        // Try each mapping rule
        for (const [pattern, getter] of FIELD_MAP) {
          if (pattern.test(haystack)) {
            const value = typeof getter === "function" ? getter(profile) : (profile[getter] || "");
            if (value && String(value).trim()) {
              fillField(el, String(value));
              filled++;
              el.style.outline = "2px solid rgba(67,233,123,0.7)";
              el.style.transition = "outline 0.3s";
              setTimeout(() => { el.style.outline = ""; }, 3000);
              break;  // first match wins
            }
          }
        }
      });
    });

    appendResultCard(
      filled > 0 ? "success" : "warning",
      filled > 0 ? "✅" : "🤔",
      filled > 0 ? `${filled} field(s) filled!` : "Nothing filled",
      filled > 0
        ? "MITRA has filled matching fields from your Supabase profile. Please review before submitting."
        : "Couldn't match your profile fields to the form. Check your Supabase profile data.",
    );

    if (btn) { btn.textContent = `✅ ${filled} filled`; }
    panelContent.scrollTop = panelContent.scrollHeight;
  }

  // Fill a field with a value, triggering React/Vue/Angular change events
  function fillField(el, value) {
    if (el.tagName === "SELECT") {
      // Find best matching option
      const val = value.toLowerCase();
      const opt = Array.from(el.options).find(o =>
        o.value.toLowerCase() === val || o.text.toLowerCase() === val
      );
      if (opt) el.value = opt.value;
    } else {
      el.value = value;
    }
    // Dispatch events so frameworks pick up the change
    ["input", "change"].forEach(evtType => {
      el.dispatchEvent(new Event(evtType, { bubbles: true }));
    });
  }

  function appendResultCard(type, emoji, title, msg) {
    const card = document.createElement("div");
    card.className = "mitra-chat-bubble";
    const cssClass = type === "error" ? "mitra-card-means" : type === "warning" ? "mitra-card-example" : "mitra-card-summary";
    card.innerHTML = `
      <div class="mitra-card ${cssClass}">
        <div class="mitra-card-header">
          <span class="mitra-card-emoji">${emoji}</span>
          <span class="mitra-card-title">${escHtml(title)}</span>
        </div>
        <p class="mitra-card-body">${escHtml(msg)}</p>
      </div>`;
    panelContent.appendChild(card);
    panelContent.scrollTop = panelContent.scrollHeight;
  }

  // ── Field Hover Tooltip ───────────────────────────────────────────────────
  function injectFieldTooltip() {
    fieldTooltip = document.createElement("div");
    fieldTooltip.id = "mitra-field-tooltip";
    fieldTooltip.style.cssText = [
      "position: fixed",
      "z-index: 2147483645",
      "pointer-events: none",
      "display: none",
    ].join(" !important; ") + " !important";
    document.body.appendChild(fieldTooltip);
  }

  function onFieldHover(e) {
    const el = e.target;
    const isInput = el.matches("input:not([type=hidden]):not([type=submit]):not([type=button]), select, textarea");
    if (!isInput) return;

    clearTimeout(tooltipTimer);
    tooltipTimer = setTimeout(() => {
      const label = getFieldLabel(el) || el.placeholder || el.name || el.id;
      if (!label) return;

      const rect = el.getBoundingClientRect();
      const tip = fieldTooltip;

      tip.innerHTML = `<span class="mitra-tip-icon">📝</span> <span>${escHtml(label)}</span>`;
      tip.style.display = "flex";

      // Position above the field
      const tipH = 32;
      let top  = rect.top - tipH - 8;
      let left = rect.left;
      if (top < 8) top = rect.bottom + 8;
      if (left + 240 > window.innerWidth) left = window.innerWidth - 244;

      tip.style.setProperty("top",  top  + "px", "important");
      tip.style.setProperty("left", left + "px", "important");
    }, 400);
  }

  function onFieldOut(e) {
    clearTimeout(tooltipTimer);
    if (fieldTooltip) fieldTooltip.style.display = "none";
  }

  // ═══════════════════════════════════════════════════════════════════════
  //  CONVERSATIONAL VOICE FILL MODULE
  // ═══════════════════════════════════════════════════════════════════════
  let voiceSession = null;  // { recognition, cancelled }

  function stopVoiceSession() {
    if (voiceSession) {
      voiceSession.cancelled = true;
      try { voiceSession.recognition.abort(); } catch (_) {}
      voiceSession = null;
    }
    window.speechSynthesis.cancel();
  }

  /**
   * Conversational voice fill: iterate through each form field,
   * ask the user via TTS, listen via SpeechRecognition, fill the field.
   */
  async function startVoiceFill(fields) {
    const voiceBtn = panel.querySelector("#mitra-voice-go");
    if (voiceBtn) { voiceBtn.disabled = true; voiceBtn.textContent = "🎤 Listening..."; }

    // Check browser support
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      appendResultCard("error", "⚠️", "Not supported",
        "Your browser does not support Speech Recognition. Please use Chrome.");
      if (voiceBtn) { voiceBtn.disabled = false; voiceBtn.textContent = "🎤 Voice Fill"; }
      return;
    }

    // Collect the actual DOM elements for filling
    const fillableFields = [];
    detectedForms.forEach(form => {
      const inputs = Array.from(form.querySelectorAll(
        "input:not([type=hidden]):not([type=submit]):not([type=button]):not([type=reset]):not([type=image]):not([type=checkbox]):not([type=radio]), select, textarea"
      ));
      inputs.forEach(el => {
        const label = getFieldLabel(el) || el.placeholder || el.name || el.id;
        if (!label) return;
        // Skip password fields
        if (el.type === "password") return;
        fillableFields.push({ el, label, type: el.type || el.tagName.toLowerCase() });
      });
    });

    if (fillableFields.length === 0) {
      appendResultCard("warning", "🤔", "No fields", "No fillable fields found for voice input.");
      if (voiceBtn) { voiceBtn.disabled = false; voiceBtn.textContent = "🎤 Voice Fill"; }
      return;
    }

    // Intro message
    appendVoiceBubble("assistant", "🎤", "Voice Fill Started",
      `I'll ask you for each field one by one. Speak your answer clearly after the beep. Say <b>"skip"</b> to skip a field or <b>"stop"</b> to end.`);
    await speakAndWait("Let's fill this form together. I'll ask for each field. Say skip to skip, or stop to end.");

    let filled = 0;

    for (let i = 0; i < fillableFields.length; i++) {
      if (voiceSession?.cancelled) break;

      const { el, label, type } = fillableFields[i];

      // Skip fields that already have values
      if (el.value && el.value.trim()) {
        appendVoiceBubble("system", "⏭️", label, `Already filled: "${el.value}" — skipping.`);
        continue;
      }

      // Ask the question
      const question = `What is your ${label}?`;
      appendVoiceBubble("assistant", "🤖", label, escHtml(question));
      await speakAndWait(question);

      // Listen for answer
      const answer = await listenForAnswer(SpeechRecognition);

      if (answer === null) {
        // Recognition failed or was cancelled
        appendVoiceBubble("system", "⚠️", "Mic error",
          "Couldn't hear you. Moving to next field.");
        continue;
      }

      const trimmed = answer.trim();

      if (/^stop$/i.test(trimmed)) {
        appendVoiceBubble("system", "🛑", "Stopped", "Voice fill ended by user.");
        await speakAndWait("Okay, stopping voice fill.");
        break;
      }

      if (/^skip$/i.test(trimmed)) {
        appendVoiceBubble("system", "⏭️", label, "Skipped.");
        continue;
      }

      // Show what user said
      appendVoiceBubble("user", "🗣️", "You said", `"${escHtml(trimmed)}"`);

      // Fill the field
      fillField(el, trimmed);
      filled++;

      // Visual highlight
      el.style.outline = "2px solid rgba(67,233,123,0.7)";
      el.style.transition = "outline 0.3s";
      setTimeout(() => { el.style.outline = ""; }, 3000);

      // Brief confirm
      appendVoiceBubble("system", "✅", label, `Filled with: "${escHtml(trimmed)}"`);
      el.scrollIntoView({ behavior: "smooth", block: "center" });

      // Small pause between fields
      await wait(500);
    }

    // Done
    appendResultCard(
      filled > 0 ? "success" : "warning",
      filled > 0 ? "✅" : "🤔",
      filled > 0 ? `Voice filled ${filled} field(s)!` : "No fields filled",
      filled > 0
        ? "Please review the filled values before submitting."
        : "No fields were filled via voice. Try again or use Autofill.",
    );
    await speakAndWait(filled > 0
      ? `Done! I filled ${filled} fields. Please review before submitting.`
      : "No fields were filled. You can try again.");

    if (voiceBtn) { voiceBtn.disabled = false; voiceBtn.textContent = "🎤 Voice Fill"; }
    voiceSession = null;
  }

  /**
   * Speak text via TTS and wait for it to finish.
   */
  function speakAndWait(text) {
    return new Promise(resolve => {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = "en-US";
      utterance.rate = 1;
      utterance.pitch = 1;
      utterance.onend = resolve;
      utterance.onerror = resolve;
      window.speechSynthesis.speak(utterance);
      // Safety timeout in case onend doesn't fire
      setTimeout(resolve, Math.max(3000, text.length * 80));
    });
  }

  /**
   * Listen for a spoken answer using Web Speech Recognition.
   * Returns the transcript string, or null on failure.
   */
  function listenForAnswer(SpeechRecognition) {
    return new Promise(resolve => {
      const recognition = new SpeechRecognition();
      recognition.lang = "en-US";
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;
      recognition.continuous = false;

      voiceSession = { recognition, cancelled: false };

      // Show mic indicator
      showMicIndicator(true);

      let resolved = false;
      const finish = (val) => {
        if (resolved) return;
        resolved = true;
        showMicIndicator(false);
        resolve(val);
      };

      recognition.onresult = (event) => {
        const transcript = event.results[0]?.[0]?.transcript || "";
        finish(transcript);
      };

      recognition.onerror = (event) => {
        if (event.error === "no-speech" || event.error === "aborted") {
          finish(null);
        } else {
          finish(null);
        }
      };

      recognition.onend = () => {
        finish(null); // if no result came
      };

      try {
        recognition.start();
      } catch (e) {
        finish(null);
      }

      // Timeout after 10 seconds
      setTimeout(() => {
        if (!resolved) {
          try { recognition.stop(); } catch (_) {}
          finish(null);
        }
      }, 10000);
    });
  }

  /**
   * Show/hide a pulsing mic indicator in the panel.
   */
  function showMicIndicator(show) {
    let mic = panel.querySelector("#mitra-mic-indicator");
    if (show) {
      if (!mic) {
        mic = document.createElement("div");
        mic.id = "mitra-mic-indicator";
        mic.innerHTML = `<span class="mitra-mic-pulse"></span> <span>🎤 Listening… speak now</span>`;
        panelContent.appendChild(mic);
      }
      panelContent.scrollTop = panelContent.scrollHeight;
    } else {
      if (mic) mic.remove();
    }
  }

  /**
   * Append a voice conversation bubble to the panel.
   */
  function appendVoiceBubble(role, emoji, label, bodyHtml) {
    const bubble = document.createElement("div");
    const roleClass = role === "user" ? "mitra-card-example" : role === "assistant" ? "mitra-card-summary" : "mitra-card-keys";
    bubble.className = "mitra-chat-bubble";
    bubble.innerHTML = `
      <div class="mitra-card ${roleClass}">
        <div class="mitra-card-header">
          <span class="mitra-card-emoji">${emoji}</span>
          <span class="mitra-card-title">${escHtml(label)}</span>
        </div>
        <p class="mitra-card-body">${bodyHtml}</p>
      </div>`;
    panelContent.appendChild(bubble);
    panelContent.scrollTop = panelContent.scrollHeight;
  }

})();
