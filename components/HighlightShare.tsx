'use client';

import { useEffect, useState } from 'react';
import { Copy, Linkedin, MessageCircle } from 'lucide-react';
import { track } from '@/lib/analytics';
import { shareLink, shareUrl } from './ShareBar';

/** Select text in the article to share it as a quote (brief P2.16). */
export default function HighlightShare({ bodyId, url, slug }: { bodyId: string; url: string; slug: string }) {
  const [selection, setSelection] = useState<{ text: string; x: number; y: number } | null>(null);

  useEffect(() => {
    const onSelect = () => {
      const sel = window.getSelection();
      const text = sel?.toString().trim() || '';
      const body = document.getElementById(bodyId);
      if (!sel || !body || text.length < 15 || sel.rangeCount === 0 || !body.contains(sel.anchorNode) || !body.contains(sel.focusNode)) {
        setSelection(null);
        return;
      }
      const rect = sel.getRangeAt(0).getBoundingClientRect();
      setSelection({ text: text.slice(0, 280), x: rect.left + rect.width / 2, y: rect.top });
    };
    const onMouseUp = () => setTimeout(onSelect, 0);
    document.addEventListener('mouseup', onMouseUp);
    document.addEventListener('keyup', onMouseUp);
    document.addEventListener('touchend', onMouseUp);
    const onScroll = () => setSelection(null);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      document.removeEventListener('mouseup', onMouseUp);
      document.removeEventListener('keyup', onMouseUp);
      document.removeEventListener('touchend', onMouseUp);
      window.removeEventListener('scroll', onScroll);
    };
  }, [bodyId]);

  if (!selection) return null;
  const quote = `“${selection.text}”`;
  const left = Math.min(Math.max(selection.x - 130, 8), window.innerWidth - 268);
  const top = Math.max(selection.y - 56, 8);

  const btn = 'flex min-h-[44px] items-center gap-1.5 px-3 text-sm font-medium text-white hover:text-gold';
  return (
    <div
      role="toolbar"
      aria-label="Share quote"
      className="fixed z-[70] flex items-center rounded-lg bg-navy shadow-xl"
      style={{ left, top }}
      onMouseDown={(e) => e.preventDefault()}
    >
      <a
        href={shareLink('linkedin', url, quote)}
        target="_blank"
        rel="noopener noreferrer"
        className={btn}
        onClick={async () => {
          track('share_click', { slug, network: 'linkedin', type: 'quote' });
          // LinkedIn ignores pre-filled text, so the quote goes on the clipboard to paste.
          try { await navigator.clipboard.writeText(`${quote}\n${shareUrl(url, 'linkedin')}`); } catch {}
        }}
      >
        <Linkedin className="h-4 w-4" aria-hidden /> LinkedIn
      </a>
      <a
        href={shareLink('whatsapp', url, quote)}
        target="_blank"
        rel="noopener noreferrer"
        className={btn}
        onClick={() => track('share_click', { slug, network: 'whatsapp', type: 'quote' })}
      >
        <MessageCircle className="h-4 w-4" aria-hidden /> WhatsApp
      </a>
      <button
        type="button"
        className={btn}
        onClick={async () => {
          track('share_click', { slug, network: 'copy', type: 'quote' });
          try { await navigator.clipboard.writeText(`${quote}\n${shareUrl(url, 'copy')}`); } catch {}
          setSelection(null);
        }}
      >
        <Copy className="h-4 w-4" aria-hidden /> Copy
      </button>
    </div>
  );
}
