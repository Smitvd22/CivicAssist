'use client';

import { useEffect, useMemo, useState } from 'react';
import { fetchProfile } from '../services/profileApi';
import type { AnswerState } from '../utils/userFilters';
import {
  CANONICAL_RESULTS_PATH,
  INITIAL_ANSWERS,
  buildSearchParams,
  hasSessionToken,
  loadCachedAnswers,
  profileToAnswers
} from '../utils/userFilters';

type Options = {
  deferUntilResolved?: boolean;
};

function buildPathFromAnswers(values: AnswerState | null) {
  if (!values) return null;
  const query = buildSearchParams(values).toString();
  return query ? `/results?${query}` : null;
}

export function useDynamicResultsPath(options?: Options) {
  const defer = Boolean(options?.deferUntilResolved);
  const cachedPath = useMemo(() => buildPathFromAnswers(loadCachedAnswers()), []);

  const initialPath = cachedPath ?? (defer ? null : CANONICAL_RESULTS_PATH);
  const [path, setPath] = useState<string | null>(initialPath);
  const [isReady, setIsReady] = useState(Boolean(initialPath));

  useEffect(() => {
    if (cachedPath) {
      setPath(cachedPath);
      setIsReady(true);
      return;
    }

    let cancelled = false;

    async function resolveFromProfile() {
      const fallback = () => {
        setPath(prev => prev ?? CANONICAL_RESULTS_PATH);
        setIsReady(true);
      };

      if (!hasSessionToken()) {
        fallback();
        return;
      }

      try {
        const profile = await fetchProfile();
        if (cancelled) return;
        if (profile) {
          const answers = { ...INITIAL_ANSWERS, ...profileToAnswers(profile) } as AnswerState;
          const nextPath = buildPathFromAnswers(answers);
          if (nextPath) {
            setPath(nextPath);
            setIsReady(true);
            return;
          }
        }
        fallback();
      } catch {
        if (!cancelled) {
          fallback();
        }
      }
    }

    if (defer) {
      if (!path) {
        resolveFromProfile();
      }
    } else if (path === CANONICAL_RESULTS_PATH || path === null) {
      resolveFromProfile();
    }

    return () => {
      cancelled = true;
    };
  }, [cachedPath, defer, path]);

  return { path: path ?? null, isReady };
}
