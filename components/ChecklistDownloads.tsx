'use client';

import { useEffect, useState } from 'react';
import { Download, X } from 'lucide-react';
import { track } from '@/lib/analytics';
import NewsletterSignup from './NewsletterSignup';

/**
 * Checklist PDF downloads (brief P3.11). The download always starts straight away; the
 * newsletter offer appears alongside it and is optional, so nothing is gated.
 */
export default function ChecklistDownloads({ bodyId, slug, category }: { bodyId: string; slug: string; category?: string | null }) {
  const [offer, setOffer] = useState(false);

  useEffect(() => {
    const body = document.getElementById(bodyId);
    if (!body) return;
    const onClick = (e: MouseEvent) => {
      const link = (e.target as HTMLElement).closest<HTMLAnchorElement>('a.checklist-download');
      if (!link) return;
      track('download_checklist', { slug, checklist: link.dataset.checklist });
      setOffer(true);
    };
    body.addEventListener('click', onClick);
    return () => body.removeEventListener('click', onClick);
  }, [bodyId, slug]);

  if (!offer) return null;
  return (
    <div role="dialog" aria-label="Get more checklists" className="fixed bottom-20 right-4 z-50 w-[min(92vw,380px)] rounded-2xl border border-navy/10 bg-white p-5 shadow-2xl">
      <button type="button" onClick={() => setOffer(false)} aria-label="Close" className="absolute right-2 top-2 flex h-11 w-11 items-center justify-center text-navy/60 hover:text-navy">
        <X className="h-5 w-5" aria-hidden />
      </button>
      <p className="flex items-center gap-2 pr-8 font-semibold text-navy">
        <Download className="h-4 w-4 text-gold" aria-hidden /> Your checklist is downloading
      </p>
      <p className="mt-1 mb-4 text-sm text-navy/70">Want the next one by email? Optional; we only send new insights.</p>
      <NewsletterSignup location="download" interest={category} post={slug} layout="stack" />
    </div>
  );
}
