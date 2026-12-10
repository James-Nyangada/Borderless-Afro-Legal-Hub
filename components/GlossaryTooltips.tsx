'use client';

import { useEffect, useRef, useState } from 'react';
import { track } from '@/lib/analytics';
import type { GlossaryTerm } from '@/lib/posts';

/**
 * Tooltips for glossary terms marked in the article body (brief P2.6). Hover, focus or tap a
 * term to open it; Escape or tapping elsewhere closes it. Each term is described by a hidden
 * definition (aria-describedby) so screen readers hear it without opening anything.
 */
export default function GlossaryTooltips({ terms, bodyId }: { terms: GlossaryTerm[]; bodyId: string }) {
  const [open, setOpen] = useState<{ term: GlossaryTerm; rect: DOMRect } | null>(null);
  const tipRef = useRef<HTMLDivElement>(null);
  const opened = useRef(new Set<string>());
  const closeTimer = useRef<number | undefined>(undefined);
  const hideRef = useRef<() => void>(() => undefined);

  useEffect(() => {
    const body = document.getElementById(bodyId);
    if (!body) return;
    const bySlug = new Map(terms.map((t) => [t.slug, t]));
    const elements = Array.from(body.querySelectorAll<HTMLElement>('.glossary-term'));

    const show = (el: HTMLElement) => {
      const term = bySlug.get(el.dataset.term || '');
      if (!term) return;
      window.clearTimeout(closeTimer.current);
      elements.forEach((e) => e.setAttribute('aria-expanded', String(e === el)));
      setOpen({ term, rect: el.getBoundingClientRect() });
      if (!opened.current.has(term.slug)) {
        opened.current.add(term.slug);
        track('glossary_open', { term: term.term });
      }
    };
    const hide = () => {
      elements.forEach((e) => e.setAttribute('aria-expanded', 'false'));
      setOpen(null);
    };
    hideRef.current = hide;
    const hideSoon = () => {
      closeTimer.current = window.setTimeout(hide, 250);
    };

    const handlers = elements.map((el) => {
      const onEnter = () => show(el);
      const onClick = (e: Event) => {
        e.preventDefault();
        if (el.getAttribute('aria-expanded') === 'true') hide();
        else show(el);
      };
      const onKey = (e: KeyboardEvent) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          show(el);
        }
      };
      el.addEventListener('mouseenter', onEnter);
      el.addEventListener('mouseleave', hideSoon);
      el.addEventListener('focus', onEnter);
      el.addEventListener('blur', hideSoon);
      el.addEventListener('click', onClick);
      el.addEventListener('keydown', onKey);
      return () => {
        el.removeEventListener('mouseenter', onEnter);
        el.removeEventListener('mouseleave', hideSoon);
        el.removeEventListener('focus', onEnter);
        el.removeEventListener('blur', hideSoon);
        el.removeEventListener('click', onClick);
        el.removeEventListener('keydown', onKey);
      };
    });

    const onKeyDown = (e: KeyboardEvent) => e.key === 'Escape' && hide();
    const onScroll = () => hide();
    const onDocClick = (e: MouseEvent) => {
      const target = e.target as Node;
      if (!tipRef.current?.contains(target) && !(target as HTMLElement).closest?.('.glossary-term')) hide();
    };
    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('click', onDocClick);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      handlers.forEach((off) => off());
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('click', onDocClick);
      window.removeEventListener('scroll', onScroll);
      window.clearTimeout(closeTimer.current);
    };
  }, [terms, bodyId]);

  const width = 300;
  const left = open ? Math.min(Math.max(open.rect.left + open.rect.width / 2 - width / 2, 12), window.innerWidth - width - 12) : 0;
  const below = open ? open.rect.bottom + 8 : 0;

  return (
    <>
      {/* Hidden definitions referenced by aria-describedby */}
      <div className="sr-only">
        {terms.map((t) => (
          <span key={t.slug} id={`glossary-${t.slug}`}>{`${t.term}: ${t.shortDefinition}`}</span>
        ))}
      </div>
      {open && (
        <div
          ref={tipRef}
          role="tooltip"
          onMouseEnter={() => window.clearTimeout(closeTimer.current)}
          onMouseLeave={() => {
            closeTimer.current = window.setTimeout(() => hideRef.current(), 250);
          }}
          className="fixed z-[70] rounded-xl border border-navy/10 bg-white p-4 text-sm shadow-xl"
          style={{ left, top: below, width }}
        >
          <p className="font-semibold text-navy">{open.term.term}</p>
          <p className="mt-1 leading-relaxed text-navy/80">{open.term.shortDefinition}</p>
          {open.term.link && (
            <a href={open.term.link} className="mt-2 inline-block font-medium text-navy underline decoration-gold underline-offset-4">
              Read more
            </a>
          )}
        </div>
      )}
    </>
  );
}
