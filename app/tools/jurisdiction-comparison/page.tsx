import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Info } from "lucide-react";
import Footer from "@/components/Footer";
import JurisdictionTable from "@/components/JurisdictionTable";
import { getJurisdictions } from "@/lib/tools";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Company set-up across Africa: jurisdiction comparison",
  description:
    "Compare entity types, minimum capital, foreign ownership limits, timelines and registration bodies for setting up a company across African jurisdictions.",
  alternates: { canonical: "/tools/jurisdiction-comparison" },
};

// Jurisdiction comparison (brief P3.12). Rows are entered and verified in the dashboard.
export default async function JurisdictionComparisonPage() {
  const rows = await getJurisdictions();
  if (rows.length === 0) notFound();

  return (
    <div className="min-h-screen bg-white text-navy">
      <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <p className="text-sm font-semibold uppercase tracking-wider text-gold">Tools</p>
        <h1 className="mt-2 text-4xl font-bold tracking-tight sm:text-5xl">Setting up a company: country comparison</h1>
        <p className="mt-4 max-w-3xl text-lg text-navy/70">
          The main set-up requirements side by side. Each row shows when it was last checked; rules change, so confirm the
          current position before you act.
        </p>

        <div role="note" className="mt-8 flex gap-3 rounded-xl border border-gold/40 bg-cream/60 p-4 text-sm text-navy/80">
          <Info className="mt-0.5 h-5 w-5 shrink-0 text-gold" aria-hidden />
          <p>
            <strong className="text-navy">General information, not legal advice.</strong> This table summarises publicly available rules and
            does not create a lawyer–client relationship. Take advice on your own circumstances before making decisions.
          </p>
        </div>

        <JurisdictionTable rows={rows} />

        <p className="mt-10 text-navy/70">
          Want the full picture for one country? <Link href="/categories" className="font-semibold underline decoration-gold underline-offset-4">Browse our analysis by topic</Link>{" "}
          or <Link href="/contact" className="font-semibold underline decoration-gold underline-offset-4">get in touch</Link>.
        </p>
      </main>
      <Footer />
    </div>
  );
}
