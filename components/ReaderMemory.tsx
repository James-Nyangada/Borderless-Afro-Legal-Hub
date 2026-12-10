'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BookOpen, X } from 'lucide-react';
import { getPositions, recordVisit, type SavedPosition } from '@/lib/reader';

/**
 * Site-wide: remembers the visit date for "New" badges (P3.6) and offers
 * "Continue reading" for an article left part-way (P3.5).
 */
export default function ReaderMemory() {
  const pathname = usePathname();
  const [resume, setResume] = useState<SavedPosition | null>(null);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    recordVisit();
  }, []);

  useEffect(() => {
    const current = pathname?.startsWith('/blog/') ? decodeURIComponent(pathname.slice(6)) : null;
    const latest = Object.values(getPositions())
      .filter((p) => p.slug !== current && p.percent >= 5 && p.percent < 90)
      .sort((a, b) => b.savedAt - a.savedAt)[0];
    setResume(latest || null);
  }, [pathname]);

  if (!resume || dismissed || pathname?.startsWith('/preview')) return null;

  return (
    <div className="fixed bottom-4 left-4 right-4 z-30 mx-auto flex max-w-xl items-center gap-3 rounded-xl bg-navy px-4 py-3 text-white shadow-xl sm:right-auto" role="region" aria-label="Continue reading">
      <BookOpen className="h-5 w-5 shrink-0 text-gold" aria-hidden />
      <Link href={`/blog/${resume.slug}#resume`} className="min-w-0 flex-1 text-sm" onClick={() => setDismissed(true)}>
        <span className="block text-white/70">Continue reading ({Math.round(resume.percent)}%)</span>
        <span className="block truncate font-semibold">{resume.title}</span>
      </Link>
      <button type="button" onClick={() => setDismissed(true)} aria-label="Dismiss" className="flex h-11 w-11 items-center justify-center rounded-full text-white/70 hover:text-white">
        <X className="h-5 w-5" aria-hidden />
      </button>
    </div>
  );
}
