'use client';

import { useEffect } from 'react';
import { clearPosition, getPositions, markRead, savePosition } from '@/lib/reader';

/**
 * Saves how far the reader got (P3.5), restores it when they come back via "Continue reading",
 * and marks the post as read at 90% (series ticks, P3.7).
 */
export default function ReadingPosition({ slug, title, bodyId }: { slug: string; title: string; bodyId: string }) {
  useEffect(() => {
    if (window.location.hash === '#resume') {
      const saved = getPositions()[slug];
      if (saved) setTimeout(() => window.scrollTo({ top: saved.scrollY, behavior: 'smooth' }), 300);
      history.replaceState(null, '', window.location.pathname + window.location.search);
    }

    let timer: number | undefined;
    const onScroll = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        const body = document.getElementById(bodyId);
        if (!body) return;
        const rect = body.getBoundingClientRect();
        const percent = Math.min(Math.max(((window.innerHeight - rect.top) / rect.height) * 100, 0), 100);
        if (percent >= 90) {
          clearPosition(slug);
          markRead(slug);
        } else if (percent >= 5) {
          savePosition({ slug, title, percent, scrollY: window.scrollY, savedAt: Date.now() });
        }
      }, 400);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.clearTimeout(timer);
    };
  }, [slug, title, bodyId]);

  return null;
}
