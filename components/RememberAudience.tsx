'use client';

import { useEffect } from 'react';
import { setAudience } from '@/lib/reader';

/** Visiting a /start/ page directly also remembers the audience (brief P3.1). */
export default function RememberAudience({ audience }: { audience: string }) {
  useEffect(() => setAudience(audience), [audience]);
  return null;
}
