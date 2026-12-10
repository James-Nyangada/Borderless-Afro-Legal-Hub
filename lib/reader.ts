'use client';

// Browser-only reading memory (brief P3.5 to P3.7). Nothing here leaves the reader's device.

const safe = <T,>(fn: () => T, fallback: T): T => {
  try {
    return fn();
  } catch {
    return fallback;
  }
};

export type SavedPosition = { slug: string; title: string; percent: number; scrollY: number; savedAt: number };

const POSITIONS_KEY = 'readingPositions';
const READ_KEY = 'readPosts';

export const getPositions = (): Record<string, SavedPosition> =>
  safe(() => JSON.parse(localStorage.getItem(POSITIONS_KEY) || '{}'), {});

export const savePosition = (pos: SavedPosition) =>
  safe(() => {
    const all = getPositions();
    all[pos.slug] = pos;
    // Keep the 20 most recent.
    const trimmed = Object.values(all).sort((a, b) => b.savedAt - a.savedAt).slice(0, 20);
    localStorage.setItem(POSITIONS_KEY, JSON.stringify(Object.fromEntries(trimmed.map((p) => [p.slug, p]))));
  }, undefined);

export const clearPosition = (slug: string) =>
  safe(() => {
    const all = getPositions();
    delete all[slug];
    localStorage.setItem(POSITIONS_KEY, JSON.stringify(all));
  }, undefined);

export const getReadPosts = (): string[] => safe(() => JSON.parse(localStorage.getItem(READ_KEY) || '[]'), []);

export const markRead = (slug: string) =>
  safe(() => {
    const read = new Set(getReadPosts());
    read.add(slug);
    localStorage.setItem(READ_KEY, JSON.stringify(Array.from(read).slice(-200)));
  }, undefined);

/** The previous visit's date, fixed for the whole browsing session (brief P3.6). */
export const getPreviousVisit = (): number | null =>
  safe(() => {
    const value = sessionStorage.getItem('previousVisit');
    return value ? Number(value) || null : null;
  }, null);

export const recordVisit = () =>
  safe(() => {
    if (sessionStorage.getItem('visitRecorded')) return;
    const last = localStorage.getItem('lastVisit');
    if (last) sessionStorage.setItem('previousVisit', last);
    sessionStorage.setItem('visitRecorded', '1');
    localStorage.setItem('lastVisit', String(Date.now()));
  }, undefined);

export const getAudience = (): string | null => safe(() => localStorage.getItem('audience'), null);
export const setAudience = (audience: string) => safe(() => localStorage.setItem('audience', audience), undefined);
