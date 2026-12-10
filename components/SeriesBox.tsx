'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { CheckCircle2, Circle } from 'lucide-react';
import { getReadPosts } from '@/lib/reader';
import { track } from '@/lib/analytics';
import type { Navigation } from '@/lib/posts';

/** "Part 2 of 4" box with ticks on parts already read (brief P3.7). */
export default function SeriesBox({ series, currentSlug }: { series: NonNullable<Navigation['series']>; currentSlug: string }) {
  const [read, setRead] = useState<string[]>([]);
  useEffect(() => setRead(getReadPosts()), []);
  const index = series.parts.findIndex((p) => p.slug === currentSlug);

  return (
    <aside aria-label={`Series: ${series.title}`} className="my-8 rounded-2xl border border-gold/30 bg-cream/50 p-5">
      <p className="text-xs font-semibold uppercase tracking-wider text-navy/60">
        Series · Part {index + 1} of {series.parts.length}
      </p>
      <p className="mt-1 font-bold text-navy">{series.title}</p>
      <ol className="mt-3 space-y-1">
        {series.parts.map((part, i) => {
          const isCurrent = part.slug === currentSlug;
          const done = read.includes(part.slug);
          return (
            <li key={part._id} className="flex items-start gap-2 text-sm">
              {done ? (
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-green-700" aria-label="Read" />
              ) : (
                <Circle className="mt-0.5 h-4 w-4 shrink-0 text-navy/30" aria-hidden />
              )}
              {isCurrent ? (
                <span className="font-semibold text-navy" aria-current="page">Part {i + 1}: {part.title}</span>
              ) : (
                <Link
                  href={`/blog/${part.slug}`}
                  onClick={() => track('read_next_click', { from_slug: currentSlug, to_slug: part.slug, position: `series-${i + 1}` })}
                  className="text-navy/80 underline-offset-4 hover:text-navy hover:underline"
                >
                  Part {i + 1}: {part.title}
                </Link>
              )}
            </li>
          );
        })}
      </ol>
    </aside>
  );
}
