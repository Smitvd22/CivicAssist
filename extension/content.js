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
  }

  function fullReset() {
    stopAllTTS();
    state.cache      = { "en-US": null, "hi-IN": null };
    state.history    = { "en-US": [], "hi-IN": [] };
    state.selectedText = "";
    state.isLoading  = false;
    state.language   = "en-US";
    syncLangSelector();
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

})();
