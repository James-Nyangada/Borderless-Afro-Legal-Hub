'use client';

import Link from 'next/link';
import type { ComponentProps } from 'react';
import { track, type AnalyticsEvent } from '@/lib/analytics';

type Props = ComponentProps<typeof Link> & {
  event?: AnalyticsEvent;
  eventProps?: Record<string, unknown>;
};

/** A Next.js Link that sends an analytics event when clicked. */
export default function TrackedLink({ event, eventProps, onClick, ...props }: Props) {
  return (
    <Link
      {...props}
      onClick={(e) => {
        if (event) track(event, eventProps);
        onClick?.(e);
      }}
    />
  );
}
