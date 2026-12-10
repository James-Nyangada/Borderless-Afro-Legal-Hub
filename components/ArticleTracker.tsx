'use client';

import { useEffect } from 'react';
import { API_URL } from '@/lib/api';
import { track } from '@/lib/analytics';

type Props = {
  postId: string;
  slug: string;
  category?: string | null;
  author?: string | null;
  readTimeMinutes: number;
  /** id of the element wrapping the article body; scroll depth is measured against it only. */
  bodyId: string;
};

const MILESTONES = [25, 50, 75, 100] as const;

export default function ArticleTracker({ postId, slug, category, author, readTimeMinutes, bodyId }: Props) {
  useEffect(() => {
    const startedAt = Date.now();
    let audience: string | null = null;
    try {
      audience = localStorage.getItem('audience');
    } catch {}

    track('article_view', { slug, category, author, ...(audience ? { audience } : {}) });

    // View count lives on the server so cached pages still count every visit (once per tab session).
    const viewKey = `viewed:${postId}`;
    try {
      if (!sessionStorage.getItem(viewKey)) {
        sessionStorage.setItem(viewKey, '1');
        fetch(`${API_URL}/posts/${postId}/view`, { method: 'POST', keepalive: true }).catch(() => {});
      }
    } catch {}

    const fired = new Set<number>();
    let completed = false;
    // A finished read needs 75% scrolled AND at least 40% of the estimated read time on the page.
    const minSeconds = readTimeMinutes * 60 * 0.4;

    const measure = () => {
      const body = document.getElementById(bodyId);
      if (!body) return;
      const rect = body.getBoundingClientRect();
      const total = rect.height;
      if (total <= 0) return;
      const seen = Math.min(Math.max(window.innerHeight - rect.top, 0), total);
      const percent = (seen / total) * 100;

      for (const milestone of MILESTONES) {
        if (percent >= milestone && !fired.has(milestone)) {
          fired.add(milestone);
          track(`scroll_${milestone}`, { slug });
        }
      }

      const seconds = (Date.now() - startedAt) / 1000;
      if (!completed && percent >= 75 && seconds >= minSeconds) {
        completed = true;
        track('read_complete', { slug, category, seconds_on_page: Math.round(seconds) });
      }
    };

    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(measure);
    };

    // Re-check on a timer too: a fast reader may hit 75% before the time threshold.
    const interval = window.setInterval(() => {
      if (completed) window.clearInterval(interval);
      else measure();
    }, 5000);

    window.addEventListener('scroll', onScroll, { passive: true });
    measure();
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.clearInterval(interval);
      cancelAnimationFrame(frame);
    };
  }, [postId, slug, category, author, readTimeMinutes, bodyId]);

  return null;
}
