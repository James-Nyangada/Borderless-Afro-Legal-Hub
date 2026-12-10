import { Mail } from 'lucide-react';
import NewsletterSignup from './NewsletterSignup';

type Props = {
  location?: string;
  categorySlug?: string | null;
  categoryName?: string | null;
};

/** Newsletter card used inside post grids. Names the category when there is one. */
export default function InlineSubscribeCard({ location = 'blog_grid', categorySlug, categoryName }: Props) {
  return (
    <div className="relative flex h-full min-h-[360px] w-full flex-col items-center justify-center overflow-hidden rounded-2xl border border-gold/20 bg-gold/10 p-8 text-center">
      <div className="absolute right-0 top-0 -mr-10 -mt-10 h-32 w-32 rounded-full bg-gold/20 blur-2xl" aria-hidden />
      <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-full bg-gold/20">
        <Mail className="h-6 w-6 text-navy" aria-hidden />
      </div>
      <h3 className="mb-3 text-2xl font-bold text-navy">
        {categoryName ? `Get new ${categoryName} insights by email` : 'Join our newsletter'}
      </h3>
      <p className="mb-8 max-w-sm text-sm text-navy/70">
        Regulatory insights and cross-border analysis, delivered to your inbox. No spam; unsubscribe any time.
      </p>
      <div className="w-full max-w-xs">
        <NewsletterSignup location={location} interest={categorySlug} layout="stack" buttonLabel="Subscribe" />
      </div>
    </div>
  );
}
