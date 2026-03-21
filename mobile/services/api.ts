import { Scheme, EvaluationResponse, UserAnswers } from '@/types';
import Constants from 'expo-constants';

// For physical devices, localhost won't point to the development machine.
// We extract the local IP from the Expo manifest.
let host = 'localhost';
if (Constants.expoConfig?.hostUri) {
  host = Constants.expoConfig.hostUri.split(':')[0];
}
const API_BASE = `http://${host}:4000`;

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
