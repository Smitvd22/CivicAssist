import type { UserProfile } from '../types';

export const ANSWER_CACHE_KEY = 'civicassist.cachedAnswers';
export const PROFILE_CACHE_KEY = 'civicassist.cachedProfile';
export const SESSION_CACHE_KEY = 'civicassist.session';

export const CANONICAL_RESULTS_QUERY = 'age=15&income=80000&gender=Male&category=General&occupation=Student&education=Below+10th&state=Maharashtra&isStudent=true';
export const CANONICAL_RESULTS_PATH = `/results?${CANONICAL_RESULTS_QUERY}`;

export const INITIAL_ANSWERS = {
  age: '',
  income: '',
  gender: '',
  category: '',
  occupation: '',
  education: '',
  state: '',
  disability: false,
  isStudent: false,
  isBpl: false
};

export type AnswerState = typeof INITIAL_ANSWERS;

export type ProfilePayload = {
  age: number | null;
  income: number | null;
  gender: string | null;
  category: string | null;
  occupation: string | null;
  education: string | null;
  state: string | null;
  disability: boolean;
  family_size: number | null;
};

type StorageLike = {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
};

function getStorage(): StorageLike | null {
  if (typeof globalThis === 'undefined') return null;
  const possibleStorage = (globalThis as Record<string, unknown>).localStorage as StorageLike | undefined;
  return possibleStorage ?? null;
}

export function numberToAgeRange(age?: number | null) {
  if (age == null) return '';
  if (age <= 10) return '1-10';
  if (age <= 20) return '11-20';
  if (age <= 40) return '21-40';
  if (age <= 60) return '41-60';
  return '60+';
}

export function numberToIncomeRange(value?: number | null) {
  if (value == null) return '';
  if (value < 100000) return 'Below ₹1L';
  if (value < 250000) return '₹1L-₹2.5L';
  if (value < 500000) return '₹2.5L-₹5L';
  if (value < 1000000) return '₹5L-₹10L';
  return 'Above ₹10L';
}

export function ageRangeToNumber(range: string) {
  const map: Record<string, number> = { '1-10': 5, '11-20': 15, '21-40': 30, '41-60': 50, '60+': 65 };
  return map[range] || 25;
}

export function incomeRangeToNumber(range: string) {
  const map: Record<string, number> = {
    'Below ₹1L': 80000,
    '₹1L-₹2.5L': 175000,
    '₹2.5L-₹5L': 375000,
    '₹5L-₹10L': 750000,
    'Above ₹10L': 1200000
  };
  return map[range] || 300000;
}

export function answersToProfilePayload(values: AnswerState): ProfilePayload {
  return {
    age: values.age ? ageRangeToNumber(values.age) : null,
    income: values.income ? incomeRangeToNumber(values.income) : null,
    gender: values.gender || null,
    category: values.category || null,
    occupation: values.occupation || null,
    education: values.education || null,
    state: values.state || null,
    disability: values.disability || false,
    family_size: null
  };
}

export function hasSessionToken() {
  const storage = getStorage();
  if (!storage) return false;
  return Boolean(storage.getItem(SESSION_CACHE_KEY));
}

export function profileToAnswers(profile: UserProfile | null) {
  if (!profile) return {} as Partial<AnswerState>;
  return {
    age: numberToAgeRange(profile.age ?? null),
    income: numberToIncomeRange(profile.income ?? null),
    gender: profile.gender || '',
    category: profile.category || '',
    occupation: profile.occupation || '',
    education: profile.education || '',
    state: profile.state || '',
    disability: Boolean(profile.disability),
    isStudent: (profile.occupation || '').toLowerCase() === 'student',
    isBpl: Boolean((profile as any)?.is_bpl)
  } satisfies Partial<AnswerState>;
}

export function loadCachedAnswers(): AnswerState | null {
  const storage = getStorage();
  if (!storage) return null;
  const cached = storage.getItem(ANSWER_CACHE_KEY);
  if (!cached) return null;
  try {
    return JSON.parse(cached) as AnswerState;
  } catch (error) {
    console.warn('Unable to parse cached answers', error);
    return null;
  }
}

export function cacheAnswers(values: AnswerState) {
  const storage = getStorage();
  if (!storage) return;
  storage.setItem(ANSWER_CACHE_KEY, JSON.stringify(values));
  storage.setItem(PROFILE_CACHE_KEY, JSON.stringify(answersToProfilePayload(values)));
}

export function clearCachedAnswers() {
  const storage = getStorage();
  if (!storage) return;
  storage.removeItem(ANSWER_CACHE_KEY);
  storage.removeItem(PROFILE_CACHE_KEY);
}

export function buildSearchParams(values: AnswerState) {
  const params = new URLSearchParams();
  if (values.age) params.set('age', String(ageRangeToNumber(values.age)));
  if (values.income) params.set('income', String(incomeRangeToNumber(values.income)));
  if (values.gender) params.set('gender', values.gender);
  if (values.category) params.set('category', values.category);
  if (values.occupation) params.set('occupation', values.occupation);
  if (values.education) params.set('education', values.education);
  if (values.state) params.set('state', values.state);
  if (values.disability) params.set('disability', 'true');
  if (values.isStudent) params.set('isStudent', 'true');
  if (values.isBpl) params.set('isBpl', 'true');
  return params;
}

export function answersReady(values: AnswerState) {
  return Boolean(values.age && values.income && values.gender && values.category && values.state);
}

export function buildQueryFromProfile(profile: UserProfile | null) {
  if (!profile) return '';
  const answers: AnswerState = {
    ...INITIAL_ANSWERS,
    ...profileToAnswers(profile)
  } as AnswerState;
  return buildSearchParams(answers).toString();
}
