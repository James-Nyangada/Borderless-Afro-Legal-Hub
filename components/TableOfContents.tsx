'use client';

import { useEffect, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { track } from '@/lib/analytics';
import type { TocItem } from '@/lib/article';

type Props = { items: TocItem[]; slug: string; variant: 'sidebar' | 'mobile' };

/**
 * Table of contents from the article's H2/H3 (brief P2.3). Desktop: side column with the
 * current section highlighted. Mobile: collapsible "In this article" box under the title.
 */
export default function TableOfContents({ items, slug, variant }: Props) {
  const [active, setActive] = useState<string | null>(items[0]?.id ?? null);

  useEffect(() => {
    if (variant !== 'sidebar') return;
    const headings = items.map((i) => document.getElementById(i.id)).filter(Boolean) as HTMLElement[];
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: '-90px 0px -65% 0px' }
    );
    headings.forEach((h) => observer.observe(h));
    return () => observer.disconnect();
  }, [items, variant]);

  const list = (
    <ol className="space-y-1 text-sm">
      {items.map((item) => (
        <li key={item.id} className={item.level === 3 ? 'pl-4' : ''}>
          <a
            href={`#${item.id}`}
            onClick={() => track('toc_click', { slug, heading: item.text })}
            aria-current={variant === 'sidebar' && active === item.id ? 'location' : undefined}
            className={`block rounded py-1.5 pl-3 border-l-2 transition-colors ${
              variant === 'sidebar' && active === item.id
                ? 'border-gold font-semibold text-navy'
                : 'border-transparent text-navy/70 hover:text-navy hover:border-navy/20'
            }`}
          >
            {item.text}
          </a>
        </li>
      ))}
    </ol>
  );

  if (variant === 'mobile') {
    return (
      <details className="group mb-10 rounded-xl border border-navy/10 bg-cream/40 p-4 xl:hidden">
        <summary className="flex min-h-[44px] cursor-pointer list-none items-center justify-between font-semibold text-navy">
          In this article
          <ChevronDown className="h-5 w-5 transition-transform group-open:rotate-180" aria-hidden />
        </summary>
        <nav aria-label="In this article" className="mt-2">{list}</nav>
      </details>
    );
  }

  return (
    <nav aria-label="In this article" className="sticky top-28 max-h-[calc(100vh-8rem)] overflow-y-auto">
      <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-navy/60">In this article</p>
      {list}
    </nav>
  );
}
