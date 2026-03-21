const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:4000';

function getSession() {
  if (typeof window === 'undefined') return null;
  const raw = localStorage.getItem('civicassist.session');
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw);
    return parsed?.session?.access_token || parsed?.access_token || null;
  } catch (error) {
    console.warn('Unable to parse session payload', error);
    return null;
  }
}

export async function fetchProfile() {
  const token = getSession();
  if (!token) throw new Error('No session token');

  const response = await fetch(`${API_BASE_URL}/profile`, {
    headers: {
      Authorization: `Bearer ${token}`
    }
  });

  if (!response.ok) {
    throw new Error('Unable to fetch profile');
  }

  const data = await response.json();
  return data?.profile || null;
}

export async function saveProfile(profile: Record<string, unknown>) {
  const token = getSession();
  if (!token) throw new Error('No session token');

  const response = await fetch(`${API_BASE_URL}/profile`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify(profile)
  });

  if (!response.ok) {
    const errorPayload = await response.json().catch(() => ({}));
    const message = errorPayload?.error || 'Unable to save profile';
    throw new Error(message);
  }

  return response.json();
}

export async function addOptedScheme(schemeId: string) {
  const token = getSession();
  if (!token) throw new Error('No session token');

  const response = await fetch(`${API_BASE_URL}/profile/opted-schemes`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify({ schemeId })
  });

  if (!response.ok) {
    const errorPayload = await response.json().catch(() => ({}));
    const message = errorPayload?.error || 'Unable to update applied schemes';
    throw new Error(message);
  }

  return response.json();
}
