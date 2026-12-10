'use client';

import posthog from 'posthog-js';

// Event names from section 6 of the engagement brief. Every event carries the post slug and
// category where there is one, so the dashboard stats (D5) can be built from the same data.
export type AnalyticsEvent =
  | 'article_view'
  | 'scroll_25'
  | 'scroll_50'
  | 'scroll_75'
  | 'scroll_100'
  | 'read_complete'
  | 'toc_click'
  | 'read_next_click'
  | 'useful_vote'
  | 'share_click'
  | 'comment_submit'
  | 'newsletter_signup'
  | 'audience_select'
  | 'search_query'
  | 'glossary_open'
  | 'download_checklist';

export function track(event: AnalyticsEvent, properties: Record<string, unknown> = {}) {
  if (typeof window === 'undefined') return;
  try {
    // posthog.__loaded is false when no project key is configured (e.g. local dev).
    if ((posthog as any).__loaded) posthog.capture(event, properties);
    if (process.env.NODE_ENV === 'development') console.debug('[analytics]', event, properties);
  } catch {
    // Analytics must never break the page.
  }
}
