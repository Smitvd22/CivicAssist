const SchemeNarratorName = 'CivicAssist AI Guide';

const fetchFn = globalThis.fetch
  ? globalThis.fetch.bind(globalThis)
  : (...args) => import('node-fetch').then(({ default: fetchModule }) => fetchModule(...args));

const DID_API_KEY = process.env.DID_API_KEY;
const DID_SOURCE_URL = process.env.DID_SOURCE_URL || 'https://storage.googleapis.com/d-id-public/characters/Emma_square.png';
const DID_VOICE_ID = process.env.DID_VOICE_ID || 'en-US-JennyNeural';
const DID_POLL_INTERVAL_MS = Number(process.env.DID_POLL_INTERVAL_MS || 4000);
const DID_POLL_MAX_ATTEMPTS = Number(process.env.DID_POLL_MAX_ATTEMPTS || 20);
const DID_API_BASE = 'https://api.d-id.com';

const authValue = DID_API_KEY
  ? `Basic ${Buffer.from(DID_API_KEY.includes(':') ? DID_API_KEY : `${DID_API_KEY}:`).toString('base64')}`
  : null;

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function buildScriptFromScheme(scheme) {
  const intro = `Namaste! I'm ${SchemeNarratorName} with a quick walkthrough of the ${scheme.name} scheme.`;
  const summary = scheme.summary || scheme.description || 'This programme supports eligible beneficiaries with financial or in-kind benefits.';
  const benefits = scheme.benefits ? `Key benefit: ${scheme.benefits}.` : '';
  const complexity = scheme.application_complexity ? `The application is rated ${scheme.application_complexity} complexity.` : '';
  const eligibilityParts = [];

  if (scheme.gender && scheme.gender.length) {
    eligibilityParts.push(`Targeted for ${scheme.gender.join(', ')}.`);
  }
  if (scheme.caste && scheme.caste.length && !scheme.caste.includes('All')) {
    eligibilityParts.push(`Priority categories include ${scheme.caste.join(', ')}.`);
  }
  if (scheme.age_criteria?.general) {
    const { gte, lte } = scheme.age_criteria.general;
    if (gte || lte) {
      const lower = typeof gte === 'number' ? `${gte}` : '';
      const upper = typeof lte === 'number' ? `${lte}` : '';
      if (lower || upper) {
        eligibilityParts.push(`Age window roughly ${lower || '0'} to ${upper || 'any'} years.`);
      }
    }
  }
  if (scheme.residence && scheme.residence.length && !scheme.residence.includes('All')) {
    eligibilityParts.push(`Meant for residents of ${scheme.residence.join(', ')}.`);
  }
  if (scheme.disability) {
    eligibilityParts.push('Applicants must hold a valid disability certificate.');
  }
  if (scheme.is_bpl) {
    eligibilityParts.push('BPL documentation is mandatory.');
  }
  if (scheme.is_student) {
    eligibilityParts.push('Only current students can apply.');
  }

  const docs = (scheme.required_documents || []).slice(0, 4);
  const documentsLine = docs.length
    ? `Keep documents like ${docs.join(', ')} ready before starting.`
    : '';

  const steps = (scheme.application_process || '')
    .split(/\.\s+/)
    .filter((step) => step.trim().length > 3)
    .slice(0, 3)
    .map((step, index) => `Step ${index + 1}: ${step.trim().replace(/\.$/, '')}.`)
    .join(' ');

  const closing = scheme.link
    ? `When you are set, open the official portal linked on this page to submit your application.`
    : 'Speak with your facilitation center for filing support when ready.';

  const scriptParts = [intro, summary, benefits, complexity, eligibilityParts.join(' '), documentsLine, steps, closing]
    .filter(Boolean)
    .map((part) => part.trim());

  return scriptParts.join(' ');
}

async function requestDidTalk(script) {
  const response = await fetchFn(`${DID_API_BASE}/talks`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: authValue
    },
    body: JSON.stringify({
      source_url: DID_SOURCE_URL,
      script: {
        type: 'text',
        input: script,
        provider: {
          type: 'microsoft',
          voice_id: DID_VOICE_ID
        }
      }
    })
  });

  if (!response.ok) {
    const errorBody = await response.text();
    throw new Error(`D-ID generation failed: ${errorBody}`);
  }

  return response.json();
}

async function pollDidTalk(talkId) {
  for (let attempt = 0; attempt < DID_POLL_MAX_ATTEMPTS; attempt += 1) {
    await wait(DID_POLL_INTERVAL_MS);
    const res = await fetchFn(`${DID_API_BASE}/talks/${talkId}`, {
      headers: {
        Authorization: authValue
      }
    });

    if (!res.ok) {
      const body = await res.text();
      throw new Error(`Failed to fetch D-ID status: ${body}`);
    }

    const payload = await res.json();

    if (payload.status === 'done' && payload.result_url) {
      return payload.result_url;
    }

    if (payload.status === 'error') {
      throw new Error(payload.error || 'AI provider returned an error');
    }
  }

  throw new Error('Timed out while waiting for AI video to finish');
}

async function generateVideoForScheme(scheme) {
  const script = buildScriptFromScheme(scheme);

  if (!authValue) {
    return {
      status: 'disabled',
      videoUrl: null,
      script,
      message: 'Set DID_API_KEY (and optional DID_SOURCE_URL) to enable AI-generated videos.'
    };
  }

  const talk = await requestDidTalk(script);
  const videoUrl = await pollDidTalk(talk.id);

  return {
    status: 'ready',
    videoUrl,
    script
  };
}

module.exports = {
  generateVideoForScheme
};
