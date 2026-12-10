'use client';

import { useEffect, useState } from 'react';
import { Check, Link as LinkIcon, Linkedin, Mail, MessageCircle } from 'lucide-react';
import { track } from '@/lib/analytics';

type Network = 'whatsapp' | 'linkedin' | 'x' | 'email' | 'copy';

export const shareUrl = (url: string, network: string) => {
  const u = new URL(url);
  u.searchParams.set('utm_source', network);
  u.searchParams.set('utm_medium', 'share');
  return u.toString();
};

export const shareLink = (network: Exclude<Network, 'copy'>, url: string, text: string) => {
  const link = shareUrl(url, network);
  switch (network) {
    case 'whatsapp':
      return `https://wa.me/?text=${encodeURIComponent(`${text}\n${link}`)}`;
    case 'linkedin':
      return `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(link)}`;
    case 'x':
      return `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(link)}`;
    case 'email':
      return `mailto:?subject=${encodeURIComponent(text)}&body=${encodeURIComponent(`${text}\n\n${link}`)}`;
  }
};

const XIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden fill="currentColor">
    <path d="M18.9 2H22l-6.8 7.8L23 22h-6.2l-4.8-6.3L6.4 22H3.3l7.3-8.3L1 2h6.3l4.4 5.8L18.9 2Zm-1.1 18h1.7L6.3 3.9H4.5L17.8 20Z" />
  </svg>
);

const BUTTONS: { network: Network; label: string; Icon: React.ComponentType<{ className?: string }> }[] = [
  { network: 'whatsapp', label: 'Share on WhatsApp', Icon: MessageCircle },
  { network: 'linkedin', label: 'Share on LinkedIn', Icon: Linkedin },
  { network: 'x', label: 'Share on X', Icon: XIcon },
  { network: 'email', label: 'Share by email', Icon: Mail },
  { network: 'copy', label: 'Copy link', Icon: LinkIcon },
];

type Props = { url: string; title: string; slug: string; bodyId: string };

/**
 * Share bar (brief P2.15): WhatsApp, LinkedIn, X, Email, Copy link. Sticky on the left on
 * desktop; a slim bottom bar on mobile after 25% of the article. Links carry UTM tags.
 */
export default function ShareBar({ url, title, slug, bodyId }: Props) {
  const [copied, setCopied] = useState(false);
  const [showMobile, setShowMobile] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const body = document.getElementById(bodyId);
      if (!body) return;
      const rect = body.getBoundingClientRect();
      const seen = (window.innerHeight - rect.top) / rect.height;
      // Hide again once past the article, so it never covers the comment form.
      setShowMobile(seen >= 0.25 && rect.bottom > window.innerHeight * 0.6);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [bodyId]);

  const handle = async (network: Network) => {
    track('share_click', { slug, network, type: 'bar' });
    if (network === 'copy') {
      try {
        await navigator.clipboard.writeText(shareUrl(url, 'copy'));
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      } catch {}
    }
  };

  const render = (className: string, size: string) =>
    BUTTONS.map(({ network, label, Icon }) =>
      network === 'copy' ? (
        <button key={network} type="button" onClick={() => handle('copy')} aria-label={copied ? 'Link copied' : label} title={label} className={className}>
          {copied ? <Check className={`${size} text-green-600`} aria-hidden /> : <Icon className={size} />}
        </button>
      ) : (
        <a
          key={network}
          href={shareLink(network, url, title)}
          target={network === 'email' ? undefined : '_blank'}
          rel="noopener noreferrer"
          onClick={() => handle(network)}
          aria-label={label}
          title={label}
          className={className}
        >
          <Icon className={size} />
        </a>
      )
    );

  return (
    <>
      {/* Desktop: sticky column on the left of the article */}
      <div className="sticky top-32 hidden flex-col items-center gap-3 lg:flex" aria-label="Share this article" role="group">
        <span className="mb-1 text-xs font-semibold uppercase tracking-wider text-navy/60">Share</span>
        {render(
          'flex h-11 w-11 items-center justify-center rounded-full border border-navy/10 text-navy transition-colors hover:border-gold hover:bg-cream focus:outline-none focus:ring-2 focus:ring-gold',
          'h-5 w-5'
        )}
        <span className="sr-only" role="status">{copied ? 'Link copied' : ''}</span>
      </div>

      {/* Mobile: slim bar at the bottom. Fixed height so nothing shifts when it appears. */}
      <div
        role="group"
        aria-label="Share this article"
        aria-hidden={!showMobile}
        className={`fixed inset-x-0 bottom-0 z-40 flex h-14 items-center justify-around border-t border-navy/10 bg-white/95 px-2 backdrop-blur transition-transform duration-300 lg:hidden ${
          showMobile ? 'translate-y-0' : 'translate-y-full'
        }`}
      >
        {render('flex h-11 min-w-[44px] items-center justify-center rounded-full text-navy', 'h-5 w-5')}
      </div>
    </>
  );
}
