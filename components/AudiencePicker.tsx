'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { track } from '@/lib/analytics';
import { getAudience, setAudience } from '@/lib/reader';
import type { AudiencePath } from '@/lib/posts';

type Option = { slug: string; label: string; short: string };

/** "I am a..." picker under the hero (brief P3.1). The choice is remembered in the browser. */
export default function AudiencePicker({ options, paths }: { options: Option[]; paths: AudiencePath[] }) {
  const [chosen, setChosen] = useState<string | null>(null);

  useEffect(() => {
    const saved = getAudience();
    setChosen(saved);
    // Highlight posts on this page that belong to the reader's path.
    const ids = new Set(paths.find((p) => p.audience === saved)?.posts.map((p) => p._id) || []);
    document.querySelectorAll<HTMLElement>('[data-post-id]').forEach((el) => {
      if (ids.has(el.dataset.postId || '')) el.dataset.recommended = 'true';
    });
  }, [paths]);

  return (
    <section id="start" aria-labelledby="audience-heading" className="mx-auto max-w-7xl scroll-mt-24 px-4 pb-4 pt-12 sm:px-6 lg:px-8">
      <h2 id="audience-heading" className="text-2xl font-bold text-navy sm:text-3xl">I am a…</h2>
      <p className="mt-2 text-navy/70">Pick the one that fits and we&apos;ll suggest where to start.</p>
      <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
        {options.map((option) => {
          const active = chosen === option.slug;
          return (
            <Link
              key={option.slug}
              href={`/start/${option.slug}`}
              onClick={() => {
                setAudience(option.slug);
                track('audience_select', { audience: option.slug });
              }}
              className={`group flex min-h-[44px] items-center justify-between gap-4 rounded-2xl border p-5 transition-all hover:border-gold hover:shadow-md ${
                active ? 'border-gold bg-cream/60' : 'border-navy/10 bg-white'
              }`}
            >
              <span>
                <span className="block font-bold text-navy">{option.label}</span>
                <span className="mt-1 block text-sm text-navy/70">{option.short}</span>
              </span>
              <ArrowRight className="h-5 w-5 shrink-0 text-gold transition-transform group-hover:translate-x-1" aria-hidden />
            </Link>
          );
        })}
      </div>
    </section>
  );
}
