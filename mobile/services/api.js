const API_BASE_URL = process.env.EXPO_PUBLIC_API_BASE_URL || 'http://localhost:4000';

export async function fetchSchemes() {
  const response = await fetch(`${API_BASE_URL}/schemes`);
  return response.json();
}

export async function evaluateProfile(profile) {
  const response = await fetch(`${API_BASE_URL}/evaluate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(profile)
  });
  return response.json();
}

export async function fetchSchemeById(id) {
  const response = await fetch(`${API_BASE_URL}/scheme/${id}`);
  return response.json();
}
