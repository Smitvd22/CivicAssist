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
