'use client';

import { useId, useState } from 'react';
import { CheckCircle2, Mail } from 'lucide-react';
import { API_URL } from '@/lib/api';
import { track } from '@/lib/analytics';

type Variant = 'dark' | 'gold' | 'light';

type Props = {
  /** Where the form sits, for analytics and the subscriber record (home, article, footer...). */
  location: string;
  /** Category slug, saved as the subscriber's interest tag. */
  interest?: string | null;
  /** Slug of the article the form is on, for per-post signup stats. */
  post?: string | null;
  variant?: Variant;
  buttonLabel?: string;
  layout?: 'row' | 'stack';
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const styles: Record<Variant, { input: string; button: string; error: string; success: string; ring: string }> = {
  dark: {
    input: 'border-white/30 bg-transparent text-white placeholder-white/60 focus:ring-gold',
    button: 'bg-gold text-navy hover:bg-[#b08e4f] focus:ring-gold focus:ring-offset-charcoal',
    error: 'text-red-300',
    success: 'bg-white/10 text-white border-white/20',
    ring: 'border-red-400',
  },
  gold: {
    input: 'border-transparent bg-white text-navy placeholder-navy/50 focus:ring-navy',
    button: 'bg-navy text-white hover:bg-navy-2 focus:ring-navy focus:ring-offset-gold',
    error: 'text-red-800',
    success: 'bg-white/70 text-navy border-navy/10',
    ring: 'border-red-600',
  },
  light: {
    input: 'border-navy/15 bg-white text-navy placeholder-navy/40 focus:ring-gold',
    button: 'bg-navy text-white hover:bg-navy-2 focus:ring-navy',
    error: 'text-red-600',
    success: 'bg-green-50 text-green-800 border-green-200',
    ring: 'border-red-500',
  },
};

export default function NewsletterSignup({
  location,
  interest,
  post,
  variant = 'light',
  buttonLabel = 'Subscribe',
  layout = 'row',
}: Props) {
  const id = useId();
  const [email, setEmail] = useState('');
  const [touched, setTouched] = useState(false);
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [message, setMessage] = useState('');
  const s = styles[variant];

  const invalid = touched && email.length > 0 && !EMAIL_RE.test(email.trim());

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setTouched(true);
    if (!EMAIL_RE.test(email.trim())) {
      setStatus('error');
      setMessage('Please enter a valid email address.');
      return;
    }

    setStatus('loading');
    setMessage('');
    try {
      const res = await fetch(`${API_URL}/subscribers`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), source: location, interest: interest || undefined, post: post || undefined }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || 'Something went wrong. Please try again.');

      setStatus('success');
      setMessage(data.message || "You're subscribed. Thanks for reading!");
      setEmail('');
      if (!data.data?.alreadySubscribed) {
        track('newsletter_signup', { location, category: interest || null });
      }
    } catch (err) {
      setStatus('error');
      setMessage(err instanceof Error ? err.message : 'Something went wrong. Please try again.');
    }
  };

  if (status === 'success') {
    return (
      <div role="status" className={`flex items-center gap-3 rounded-xl border p-4 text-sm font-medium ${s.success}`}>
        <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden />
        <span>{message}</span>
      </div>
    );
  }

  const errorText = status === 'error' ? message : invalid ? 'Please enter a valid email address.' : '';

  return (
    <form onSubmit={handleSubmit} noValidate className="w-full">
      <div className={`flex gap-3 ${layout === 'row' ? 'flex-col sm:flex-row' : 'flex-col'}`}>
        <div className="relative w-full">
          <label htmlFor={id} className="sr-only">Email address</label>
          <Mail className={`pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 ${variant === 'dark' ? 'text-white/50' : 'text-navy/40'}`} aria-hidden />
          <input
            id={id}
            type="email"
            inputMode="email"
            autoComplete="email"
            placeholder="Enter your email address"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (status === 'error') setStatus('idle');
            }}
            onBlur={() => setTouched(true)}
            disabled={status === 'loading'}
            aria-invalid={Boolean(errorText)}
            aria-describedby={errorText ? `${id}-error` : undefined}
            className={`min-h-[44px] w-full rounded-lg border py-3 pl-10 pr-4 text-base shadow-sm transition-colors focus:outline-none focus:ring-2 disabled:opacity-70 ${s.input} ${errorText ? s.ring : ''}`}
          />
        </div>
        <button
          type="submit"
          disabled={status === 'loading'}
          className={`min-h-[44px] whitespace-nowrap rounded-lg px-6 py-3 text-base font-semibold shadow-sm transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-70 ${s.button}`}
        >
          {status === 'loading' ? 'Subscribing…' : buttonLabel}
        </button>
      </div>
      {errorText && (
        <p id={`${id}-error`} role="alert" className={`mt-2 text-left text-sm ${s.error}`}>
          {errorText}
        </p>
      )}
    </form>
  );
}
