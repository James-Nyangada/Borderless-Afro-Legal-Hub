'use client';

import { useEffect, useState } from 'react';
import { getPreviousVisit } from '@/lib/reader';

/** "New" on posts published since the reader's last visit (brief P3.6). */
export default function NewBadge({ publishedAt }: { publishedAt?: string | null }) {
  const [isNew, setIsNew] = useState(false);
  useEffect(() => {
    const previous = getPreviousVisit();
    setIsNew(Boolean(previous && publishedAt && new Date(publishedAt).getTime() > previous));
  }, [publishedAt]);
  if (!isNew) return null;
  return <span className="inline-flex items-center rounded-full bg-gold px-2.5 py-1 text-xs font-bold text-navy">New</span>;
}
