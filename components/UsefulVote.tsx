'use client';

import { useEffect, useState } from 'react';
import { ThumbsDown, ThumbsUp } from 'lucide-react';
import { API_URL } from '@/lib/api';
import { track } from '@/lib/analytics';

type Vote = 'yes' | 'no';

/**
 * "Was this useful?" (brief P2.8): one tap, no login, one vote per browser. After "Yes" the
 * share prompt appears; after "Not really" an optional "What was missing?" box.
 */
export default function UsefulVote({ postId, slug, onShare }: { postId: string; slug: string; onShare?: React.ReactNode }) {
  const key = `useful:${postId}`;
  const [vote, setVote] = useState<Vote | null>(null);
  const [feedback, setFeedback] = useState('');
  const [feedbackSent, setFeedbackSent] = useState(false);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(key);
      if (stored === 'yes' || stored === 'no') setVote(stored);
    } catch {}
  }, [key]);

  const cast = (value: Vote) => {
    if (vote) return;
    setVote(value);
    try { localStorage.setItem(key, value); } catch {}
    track('useful_vote', { slug, value });
    fetch(`${API_URL}/posts/${postId}/useful`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ value }),
    }).catch(() => {});
  };

  const sendFeedback = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!feedback.trim()) return;
    setFeedbackSent(true);
    fetch(`${API_URL}/posts/${postId}/feedback`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: feedback }),
    }).catch(() => {});
  };

  const btn = 'inline-flex min-h-[44px] items-center gap-2 rounded-full border px-5 py-2 text-sm font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-gold';

  return (
    <section aria-labelledby="useful-heading" className="mt-12 rounded-2xl border border-navy/10 p-6 text-center">
      <h2 id="useful-heading" className="text-lg font-bold text-navy">Was this useful?</h2>
      {!vote ? (
        <div className="mt-4 flex justify-center gap-3">
          <button type="button" onClick={() => cast('yes')} className={`${btn} border-navy/15 text-navy hover:border-gold hover:bg-cream`}>
            <ThumbsUp className="h-4 w-4" aria-hidden /> Yes
          </button>
          <button type="button" onClick={() => cast('no')} className={`${btn} border-navy/15 text-navy hover:border-gold hover:bg-cream`}>
            <ThumbsDown className="h-4 w-4" aria-hidden /> Not really
          </button>
        </div>
      ) : vote === 'yes' ? (
        <div role="status" className="mt-3">
          <p className="text-sm text-navy/70">Thanks! If it helped you, it may help someone you know.</p>
          {onShare && <div className="mt-4 flex justify-center">{onShare}</div>}
        </div>
      ) : feedbackSent ? (
        <p role="status" className="mt-3 text-sm text-navy/70">Thank you. We read every note and use them to decide what to write next.</p>
      ) : (
        <form onSubmit={sendFeedback} className="mx-auto mt-4 max-w-md text-left">
          <label htmlFor="useful-feedback" className="block text-sm font-medium text-navy">What was missing? <span className="font-normal text-navy/60">(optional)</span></label>
          <textarea
            id="useful-feedback"
            rows={3}
            maxLength={2000}
            value={feedback}
            onChange={(e) => setFeedback(e.target.value)}
            className="mt-2 w-full rounded-md border border-navy/15 px-3 py-2 text-sm focus:border-gold focus:outline-none focus:ring-2 focus:ring-gold/30"
          />
          <button type="submit" className="mt-2 min-h-[44px] rounded-md bg-navy px-4 py-2 text-sm font-semibold text-white hover:bg-navy-2">
            Send
          </button>
        </form>
      )}
    </section>
  );
}
