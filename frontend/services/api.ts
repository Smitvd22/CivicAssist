import { Scheme, EvaluationResponse, UserAnswers, SchemeVideoResponse } from '../types';

const API_BASE = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:4000';

export async function fetchSchemes(): Promise<Scheme[]> {
  const res = await fetch(`${API_BASE}/schemes`);
  if (!res.ok) throw new Error('Failed to fetch schemes');
  return res.json();
}

export async function fetchSchemeById(id: string): Promise<Scheme> {
  const res = await fetch(`${API_BASE}/scheme/${id}`);
  if (!res.ok) throw new Error('Failed to fetch scheme');
  return res.json();
}

export async function fetchSchemesByCategory(category: string): Promise<Scheme[]> {
  const res = await fetch(`${API_BASE}/schemes/category/${encodeURIComponent(category)}`);
  if (!res.ok) throw new Error('Failed to fetch by category');
  return res.json();
}

export async function fetchSimilarSchemes(id: string): Promise<Scheme[]> {
  const res = await fetch(`${API_BASE}/scheme/${id}/similar`);
  if (!res.ok) throw new Error('Failed to fetch similar');
  return res.json();
}

export async function evaluateUser(answers: UserAnswers): Promise<EvaluationResponse> {
  const res = await fetch(`${API_BASE}/evaluate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(answers),
  });
  if (!res.ok) throw new Error('Evaluation failed');
  return res.json();
}

export async function loginUser(payload: { email: string; password: string }) {
  const res = await fetch(`${API_BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error('Login failed');
  return res.json();
}

export async function signupUser(payload: { email: string; password: string }) {
  const res = await fetch(`${API_BASE}/auth/signup`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error('Signup failed');
  return res.json();
}

export async function confirmSignup(payload: { email: string | null; token: string | null; type?: string | null }) {
  const res = await fetch(`${API_BASE}/auth/confirm`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error('Confirmation failed');
  return res.json();
}

export async function generateSchemeVideo(id: string): Promise<SchemeVideoResponse> {
  const res = await fetch(`${API_BASE}/scheme/${id}/ai-video`, {
    method: 'POST'
  });
  const payload = await res.json().catch(() => null);
  if (!res.ok) {
    const message = payload?.error || payload?.message || 'Failed to generate AI video';
    throw new Error(message);
  }
  return payload as SchemeVideoResponse;
}
