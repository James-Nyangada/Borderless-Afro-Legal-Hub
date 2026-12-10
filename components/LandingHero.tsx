import Link from "next/link";
import { ArrowDown, Mail } from "lucide-react";

/**
 * Homepage hero (brief P3.2): one headline, one supporting line, two actions. No rotating
 * images, so the page paints fast and the message is clear.
 */
export default function LandingHero() {
  return (
    <section className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8">
      <div className="relative overflow-hidden rounded-3xl bg-navy px-6 py-16 text-white sm:px-12 sm:py-20 lg:px-16 lg:py-24">
        <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-gold/15 blur-3xl" aria-hidden />
        <div className="absolute -bottom-32 left-1/3 h-72 w-72 rounded-full bg-white/5 blur-3xl" aria-hidden />
        <div className="relative max-w-3xl">
          <p className="mb-4 text-sm font-semibold uppercase tracking-wider text-gold">Borderless Afro Legal Hub</p>
          <h1 className="text-4xl font-bold leading-tight sm:text-5xl lg:text-6xl">
            Cross-border capital, company set-up and relocation across Africa, made clear.
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-white/80 sm:text-xl">
            Independent legal analysis for diaspora investors, fund managers and founders building across the continent.
          </p>
          <div className="mt-10 flex flex-col gap-3 sm:flex-row">
            <Link
              href="#start"
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-lg bg-gold px-6 text-base font-semibold text-navy shadow-sm transition-colors hover:bg-[#b08e4f] focus:outline-none focus:ring-2 focus:ring-gold focus:ring-offset-2 focus:ring-offset-navy"
            >
              Start reading <ArrowDown className="h-4 w-4" aria-hidden />
            </Link>
            <Link
              href="#newsletter"
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-lg border border-white/30 px-6 text-base font-semibold text-white transition-colors hover:bg-white/10 focus:outline-none focus:ring-2 focus:ring-white"
            >
              <Mail className="h-4 w-4" aria-hidden /> Get the newsletter
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
