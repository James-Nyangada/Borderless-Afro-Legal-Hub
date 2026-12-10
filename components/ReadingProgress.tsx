'use client';

import { useEffect, useState } from 'react';

/** Thin gold bar that fills as the reader moves through the article body (brief P2.4). */
export default function ReadingProgress({ bodyId }: { bodyId: string }) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      const body = document.getElementById(bodyId);
      if (!body) return;
      const rect = body.getBoundingClientRect();
      const total = rect.height - window.innerHeight * 0.5;
      const passed = -rect.top + window.innerHeight * 0.5;
      setProgress(total > 0 ? Math.min(Math.max(passed / total, 0), 1) : 0);
    };
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      cancelAnimationFrame(frame);
    };
  }, [bodyId]);

  return (
    <div className="fixed inset-x-0 top-0 z-[60] h-1 bg-transparent" aria-hidden>
      <div className="h-full origin-left bg-gold transition-transform duration-75" style={{ transform: `scaleX(${progress})` }} />
    </div>
  );
}
