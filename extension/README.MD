# MITRA Policy Simplifier 🇮🇳

> **AI-powered Chrome extension that makes complex government policies instantly understandable for every Indian citizen.**

[![Manifest V3](https://img.shields.io/badge/Manifest-V3-blue?style=flat-square)](https://developer.chrome.com/docs/extensions/mv3/)
[![Gemini API](https://img.shields.io/badge/Powered%20by-Gemini%20AI-purple?style=flat-square)](https://ai.google.dev/)

---

## ✨ Features

| Feature | Details |
|---|---|
| **Text Selection** | Select any policy text → click "Explain with MITRA" |
| **AI Simplification** | Gemini 2.0 Flash breaks down complex text to 5th-grade level |
| **Conversational Flow** | Step-by-step reveal: Summary → Key Points → Implications → Example |
| **Follow-up Actions** | "Explain more", "Give example", "What should I do?", "हिंदी में" |
| **Text-to-Speech** | Reads the simplified explanation aloud (EN + HI) |
| **Draggable Panel** | Reposition the side panel anywhere on screen |

---

## 🚀 Quick Start

### 1. Generate Icons

> You need Node.js installed.

```bash
cd "c:\Users\dubey\OneDrive\Desktop\Coding\Dotslash"
npm install canvas
node generate-icons.js
```

This creates `icons/icon16.png`, `icons/icon48.png`, `icons/icon128.png`.

### 2. Load Extension in Chrome

1. Open Chrome and go to: `chrome://extensions/`
2. Toggle **Developer Mode** ON (top-right corner)
3. Click **Load unpacked**
4. Select the `Dotslash/` folder
5. The MITRA icon appears in your toolbar ✅

### 3. Set Your API Key

1. Click the **MITRA icon** in the Chrome toolbar
2. Paste your **Gemini API key** (from [Google AI Studio](https://aistudio.google.com/app/apikey))
3. Click **Save Key**
4. Status turns green: *"MITRA is ready!"*

### 4. Use It!

1. Go to any government website (e.g., [india.gov.in](https://india.gov.in))
2. **Select any complex paragraph** with your mouse
3. Click the **"✨ Explain with MITRA"** floating button
4. Read the simplified explanation in the side panel
5. Click follow-up buttons for more details or audio playback

---

## 📁 File Structure

```
Dotslash/
├── manifest.json         # Extension config (Manifest V3)
├── background.js         # Service worker — Gemini API calls
├── content.js            # Injected UI — text selection, panel, TTS
├── styles.css            # All extension styles (mitra-* prefixed)
├── popup.html            # Settings popup UI
├── popup.js              # Popup logic — API key management
├── generate-icons.js     # One-time icon generator script
└── icons/
    ├── icon16.png
    ├── icon48.png
    └── icon128.png
```

---

## 🔐 API Key Security

- Your key is stored in **`chrome.storage.sync`** — only accessible to this extension
- All API calls are made from the **background service worker** (not the content script), so the key is never exposed to the host page's JavaScript
- Key never leaves your browser in plaintext

---

## 🧠 How the AI Prompt Works

```
System:  You are MITRA, a friendly policy simplification assistant.
         Explain like talking to someone with no legal background.
         Always respond in valid JSON format.

User:    Simplify this policy text into:
         - Simple summary
         - Key points (bullets)
         - What it means for YOU personally
         - A real-life example
```

Follow-up calls include the full conversation history so MITRA stays in context.

---

## 🗣️ Text-to-Speech

- Uses browser's built-in **Web Speech API** — no external API needed
- **EN** button → `en-US` voice
- **HI** button → `hi-IN` voice (Hindi)
- Reads Summary + Key Points + Implications + Example in order

---

## 🔧 Troubleshooting

| Problem | Solution |
|---|---|
| "API key not configured" | Open popup → enter Gemini API key → Save |
| "Invalid API key" | Make sure it starts with `AIza...` from AI Studio |
| No floating button | Text must be ≥20 characters; try a longer selection |
| TTS not working | Check if browser has speech synthesis enabled |
| Extension not loading | Make sure icons/ folder exists (run `generate-icons.js` first) |

---

## 📜 Permissions Used

| Permission | Reason |
|---|---|
| `storage` | Save API key in `chrome.storage.sync` |
| `activeTab` | Read selected text from current tab |
| `scripting` | Inject content script |
| `<all_urls>` | Work on any website (government portals etc.) |

---

## 🤝 Contributing

Built for the **Dotslash Hackathon**. Feel free to fork and extend!

---

*MITRA — Making policies accessible for every Indian citizen* 🇮🇳
