/**
 * MITRA Policy Simplifier — Background Service Worker
 * Uses Groq API (OpenAI-compatible) for fast LLM inference.
 * All API calls are made here in the service worker to keep
 * the API key away from the content script context.
 */

const GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions";

// Best Groq model for instruction following + JSON output
const GROQ_MODEL = "llama-3.3-70b-versatile";

// ─── Message Router ──────────────────────────────────────────────────────────
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === "SIMPLIFY") {
    handleSimplify(message.selectedText, message.conversationHistory || [], message.language || "en-US")
      .then(sendResponse)
      .catch(err => sendResponse({ error: err.message }));
    return true; // keep message channel open for async response
  }

  if (message.type === "FOLLOWUP") {
    handleFollowup(message.action, message.context, message.conversationHistory || [], message.language || "en-US", message.customPrompt || "")
      .then(sendResponse)
      .catch(err => sendResponse({ error: err.message }));
    return true;
  }


  if (message.type === "EXPLAIN_FIELD") {
    handleExplainField(message.fieldLabel, message.fieldType, message.fieldName, message.language || "en-US")
      .then(sendResponse)
      .catch(err => sendResponse({ error: err.message }));
    return true;
  }
});

// ─── Get API Key from storage ────────────────────────────────────────────────
async function getApiKey() {
  return new Promise((resolve, reject) => {
    chrome.storage.sync.get(["mitraApiKey"], (result) => {
      if (chrome.runtime.lastError) return reject(new Error(chrome.runtime.lastError.message));
      if (!result.mitraApiKey) return reject(new Error("NO_API_KEY"));
      resolve(result.mitraApiKey);
    });
  });
}

// ─── Core Groq API Call (OpenAI-compatible format) ───────────────────────────
async function callGroq(apiKey, messages) {
  const response = await fetch(GROQ_API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: GROQ_MODEL,
      messages,
      temperature: 0.4,
      max_tokens: 1500,
      // Force JSON output — Groq supports this via response_format
      response_format: { type: "json_object" },
    }),
  });

  if (!response.ok) {
    const errBody = await response.json().catch(() => ({}));
    const errMsg = errBody?.error?.message || `Groq API Error: ${response.status}`;
    throw new Error(errMsg);
  }

  const data = await response.json();
  const rawText = data.choices?.[0]?.message?.content;
  if (!rawText) throw new Error("Empty response from Groq API");

  // Parse JSON — strip markdown fences if model added them anyway
  const jsonStr = rawText.replace(/^```json\s*/i, "").replace(/```\s*$/i, "").trim();
  return JSON.parse(jsonStr);
}

// ─── Build messages array from conversation history ───────────────────────────
// conversationHistory is an array of {role, content} objects for multi-turn context
function buildMessages(systemPrompt, userPrompt, conversationHistory = []) {
  return [
    { role: "system", content: systemPrompt },
    ...conversationHistory,
    { role: "user",   content: userPrompt },
  ];
}

// ─── SIMPLIFY Handler ─────────────────────────────────────────────────────────
async function handleSimplify(selectedText, conversationHistory, language) {
  const apiKey  = await getApiKey();
  const isHindi = language === "hi-IN";

  // System prompt: add Hindi instruction when needed
  const systemPrompt = [
    `You are MITRA, a friendly and warm AI assistant that helps Indian citizens understand complex government policies.`,
    `Always explain in very simple language — like talking to a 5th grader or a village elder.`,
    `Never use legal or technical jargon. Be encouraging and helpful.`,
    isHindi
      ? `IMPORTANT: The user's preferred language is Hindi. Write ALL field values in Hindi (Devanagari script) only. Keep language simple and conversational.`
      : ``,
    `IMPORTANT: You MUST always respond with valid JSON only. No markdown, no extra text.`,
  ].filter(Boolean).join("\n");

  // Extra line in user prompt telling the model to write in Hindi
  const langNote = isHindi
    ? `All values in the JSON must be written in Hindi (Devanagari script).\n`
    : ``;

  const userPrompt = `Simplify the following government/legal policy text into very simple everyday language.
The reader is a common Indian citizen with no legal or technical background.
${langNote}
Respond ONLY with this exact JSON structure (no extra text):
{
  "summary": "2-3 sentence plain-language summary of the entire text",
  "keyPoints": ["point 1", "point 2", "point 3", "up to 6 points max"],
  "whatItMeansForYou": "Direct personal implication for the reader — what does this affect in their daily life?",
  "example": "A simple real-life example illustrating this policy for a common person",
  "originalTopic": "Very short title describing what this policy is about (5 words max)"
}

Policy Text:
"""
${selectedText.slice(0, 3000)}
"""`;

  const messages = buildMessages(systemPrompt, userPrompt, conversationHistory);
  const parsed = await callGroq(apiKey, messages);

  return {
    success: true,
    data: parsed,
    assistantTurn: { role: "assistant", content: JSON.stringify(parsed) },
    userTurn:      { role: "user",      content: userPrompt },
  };
}

// ─── FOLLOWUP Handler ─────────────────────────────────────────────────────────
async function handleFollowup(action, context, conversationHistory, language, customPrompt) {
  const apiKey  = await getApiKey();
  const isHindi = language === "hi-IN";

  const systemPrompt = [
    `You are MITRA, a friendly AI policy simplifier helping Indian citizens.`,
    `Always use very simple language. Never use jargon. Be warm and encouraging.`,
    isHindi
      ? `IMPORTANT: The user prefers Hindi. Respond entirely in Hindi (Devanagari script). Keep it simple and conversational.`
      : ``,
    `IMPORTANT: Always respond with valid JSON only. No markdown, no extra text outside JSON.`,
  ].filter(Boolean).join("\n");

  const actionPrompts = {
    explain_more: `The user wants a deeper explanation of the policy already discussed.
Provide more details in very simple language, breaking it down further.
Respond ONLY with JSON: { "response": "your detailed plain-language explanation here", "type": "explain_more" }`,

    give_example: `Give 2-3 concrete, relatable real-life examples of how this policy affects a common Indian citizen.
Make examples very specific — include names, situations, locations like a village or city.
Respond ONLY with JSON: { "response": "brief intro sentence", "examples": ["example 1", "example 2", "example 3"], "type": "give_example" }`,

    what_next: `The user wants to know what action to take regarding this policy.
Provide clear, numbered action steps for a citizen. Include where to apply, what documents are needed, who to contact.
Respond ONLY with JSON: { "response": "one intro sentence", "steps": ["step 1", "step 2", "step 3", "step 4"], "type": "what_next" }`,

    hindi_summary: `Provide a simple summary of this policy in Hindi (Devanagari script).
Keep it very simple and easy to understand for a common person in India.
Respond ONLY with JSON: { "response": "Hindi summary here in Devanagari script", "type": "hindi_summary" }`,

    simplify_further: `Explain the same policy even more simply. Use shorter sentences. Remove ALL technical words.
Imagine explaining to an elderly person in a rural village who has never read a legal document.
Respond ONLY with JSON: { "response": "your ultra-simple explanation", "type": "simplify_further" }`,
  };

  // For custom prompts, use the user's exact question as the LLM prompt
  let userPrompt;
  if (action === "custom" && customPrompt) {
    userPrompt = `The user has a specific question about this policy: "${customPrompt}"

Answer clearly, simply, and helpfully. Give a direct, plain-language answer.
Respond ONLY with JSON: { "response": "your clear, simple answer to the question", "type": "custom" }`;
  } else {
    userPrompt = actionPrompts[action] || actionPrompts.explain_more;
  }
  const messages = buildMessages(systemPrompt, userPrompt, conversationHistory);
  const parsed = await callGroq(apiKey, messages);

  return {
    success: true,
    data: parsed,
    assistantTurn: { role: "assistant", content: JSON.stringify(parsed) },
    userTurn:      { role: "user",      content: userPrompt },
  };
}


// ─── EXPLAIN_FIELD Handler ─────────────────────────────────────────────────────
// Explains what a specific form field is asking for in plain language.
async function handleExplainField(fieldLabel, fieldType, fieldName, language) {
  const apiKey  = await getApiKey();
  const isHindi = language === "hi-IN";

  const systemPrompt = [
    `You are MITRA, a friendly assistant helping Indian citizens fill government and official forms.`,
    `When asked about a form field, explain it clearly in very simple everyday language.`,
    isHindi
      ? `IMPORTANT: Respond entirely in Hindi (Devanagari script). Keep it simple and conversational.`
      : ``,
    `IMPORTANT: Respond with valid JSON only. No markdown.`,
  ].filter(Boolean).join("\n");

  const userPrompt = `A user is filling a government form and wants to know what the following field is asking for.

Field label: "${fieldLabel}"
Field type: "${fieldType}"
Field name/id: "${fieldName}"

In very simple language (like explaining to a first-time user), tell them:
1. What information this field is asking for
2. Where they can find this information (e.g., on which document, card, or certificate)
3. A realistic example of what to enter

Respond ONLY with this JSON:
{ "explanation": "your simple, clear explanation in 2-3 sentences" }`;

  const messages = buildMessages(systemPrompt, userPrompt, []);
  const parsed   = await callGroq(apiKey, messages);

  return {
    success:     true,
    explanation: parsed.explanation || "This field asks for your personal information to complete the form.",
  };
}
