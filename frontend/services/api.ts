const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:4000';

export async function getSchemes() {
  const response = await fetch(`${API_BASE_URL}/schemes`);
  return response.json();
}

export async function evaluateUser(profile: Record<string, unknown>) {
  const response = await fetch(`${API_BASE_URL}/evaluate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(profile)
  });
  return response.json();
}

export async function getSchemeById(id: string) {
  const response = await fetch(`${API_BASE_URL}/scheme/${id}`);
  return response.json();
}

export async function loginUser(credentials: { email: string; password: string }) {
  const response = await fetch(`${API_BASE_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(credentials)
  });

  if (!response.ok) {
    const errorPayload = await response.json().catch(() => ({}));
    const message = errorPayload?.error || 'Login failed';
    throw new Error(message);
  }

  return response.json();
}

export async function signupUser(credentials: { email: string; password: string }) {
  const response = await fetch(`${API_BASE_URL}/auth/signup`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(credentials)
  });

  if (!response.ok) {
    const errorPayload = await response.json().catch(() => ({}));
    const message = errorPayload?.error || 'Signup failed';
    throw new Error(message);
  }

  return response.json();
}

export async function confirmSignup(payload: { email: string; token: string; type: string }) {
  const response = await fetch(`${API_BASE_URL}/auth/confirm`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });

  if (!response.ok) {
    const errorPayload = await response.json().catch(() => ({}));
    const message = errorPayload?.error || 'Confirmation failed';
    throw new Error(message);
  }

  return response.json();
}
