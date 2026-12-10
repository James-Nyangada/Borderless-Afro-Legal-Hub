'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Search, X } from 'lucide-react';
import { API_URL } from '@/lib/api';
import { track } from '@/lib/analytics';

type Item = { _id: string; title: string; slug: string; excerpt?: string; subtitle?: string; tags?: string[]; categories?: { name: string }[] };

const normalise = (s: string) => s.toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '');

// Small client-side index; at this size it is faster than a server round trip (brief P3.4).
function score(item: Item, terms: string[]) {
  const title = normalise(item.title);
  const rest = normalise([item.excerpt, item.subtitle, ...(item.tags || []), ...(item.categories || []).map((c) => c.name)].join(' '));
  let total = 0;
  for (const term of terms) {
    if (title.includes(term)) total += title.startsWith(term) ? 6 : 4;
    else if (rest.includes(term)) total += 1;
    else return 0; // every word must match somewhere
  }
  return total;
}

/** Header search with instant results (brief P3.4). */
export default function SearchDialog() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [items, setItems] = useState<Item[] | null>(null);
  const [error, setError] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const lastTracked = useRef('');

  useEffect(() => {
    if (!open) return;
    inputRef.current?.focus();
    if (items === null) {
      fetch(`${API_URL}/posts/search-index`)
        .then((r) => (r.ok ? r.json() : Promise.reject()))
        .then((d) => setItems(d.data.posts))
        .catch(() => setError(true));
    }
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open, items]);

  // "/" opens search, as on most publications.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (e.key === '/' && tag !== 'INPUT' && tag !== 'TEXTAREA' && !(e.target as HTMLElement)?.isContentEditable) {
        e.preventDefault();
        setOpen(true);
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  const results = useMemo(() => {
    const terms = normalise(query).split(/\s+/).filter((t) => t.length > 1);
    if (!items || terms.length === 0) return [];
    return items
      .map((item) => ({ item, s: score(item, terms) }))
      .filter((r) => r.s > 0)
      .sort((a, b) => b.s - a.s)
      .slice(0, 8)
      .map((r) => r.item);
  }, [items, query]);

  // Record searches once the reader pauses typing.
  useEffect(() => {
    const q = query.trim();
    if (q.length < 2 || !items) return;
    const t = setTimeout(() => {
      if (lastTracked.current !== q) {
        lastTracked.current = q;
        track('search_query', { query: q, result_count: results.length });
      }
    }, 1000);
    return () => clearTimeout(t);
  }, [query, results.length, items]);

  const go = (slug: string) => {
    setOpen(false);
    setQuery('');
    router.push(`/blog/${slug}`);
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Search articles"
        className="flex h-11 w-11 items-center justify-center rounded-full text-navy/70 transition-colors hover:bg-cream hover:text-navy"
      >
        <Search className="h-5 w-5" aria-hidden />
      </button>

      {open && (
        <div className="fixed inset-0 z-[80] bg-navy/40 backdrop-blur-sm" onClick={() => setOpen(false)}>
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Search articles"
            className="mx-auto mt-[10vh] w-[min(94vw,640px)] overflow-hidden rounded-2xl bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <form
              role="search"
              onSubmit={(e) => {
                e.preventDefault();
                if (results[0]) go(results[0].slug);
                else if (query.trim()) {
                  setOpen(false);
                  router.push(`/blogs?q=${encodeURIComponent(query.trim())}`);
                }
              }}
              className="flex items-center gap-3 border-b border-navy/10 px-4"
            >
              <Search className="h-5 w-5 shrink-0 text-navy/40" aria-hidden />
              <label htmlFor="site-search" className="sr-only">Search articles</label>
              <input
                ref={inputRef}
                id="site-search"
                type="search"
                autoComplete="off"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search articles, e.g. holding company, AfCFTA"
                className="h-14 flex-1 bg-transparent text-base text-navy placeholder:text-navy/40 focus:outline-none"
              />
              <button type="button" onClick={() => setOpen(false)} aria-label="Close search" className="flex h-11 w-11 items-center justify-center text-navy/60 hover:text-navy">
                <X className="h-5 w-5" aria-hidden />
              </button>
            </form>
            <div className="max-h-[60vh] overflow-y-auto p-2" aria-live="polite">
              {error && <p className="p-4 text-sm text-red-700">Search is unavailable right now. Please try again shortly.</p>}
              {!error && items === null && <p className="p-4 text-sm text-navy/60">Loading…</p>}
              {items && query.trim().length > 1 && results.length === 0 && (
                <p className="p-4 text-sm text-navy/70">No articles match &ldquo;{query}&rdquo;.</p>
              )}
              <ul>
                {results.map((item) => (
                  <li key={item._id}>
                    <button type="button" onClick={() => go(item.slug)} className="block w-full rounded-xl p-3 text-left hover:bg-cream focus:bg-cream focus:outline-none">
                      {item.categories?.[0] && <span className="text-xs font-semibold uppercase tracking-wide text-navy/50">{item.categories[0].name}</span>}
                      <span className="block font-semibold text-navy">{item.title}</span>
                      {(item.excerpt || item.subtitle) && <span className="mt-0.5 block line-clamp-2 text-sm text-navy/70">{item.excerpt || item.subtitle}</span>}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
