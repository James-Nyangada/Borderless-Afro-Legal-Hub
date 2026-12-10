import type { Metadata } from "next";
import Link from "next/link";
import { API_URL } from "@/lib/api";

export const metadata: Metadata = { title: "Unsubscribe", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

type Search = { searchParams: Promise<{ type?: string; token?: string; confirm?: string }> };

// Unsubscribe links in emails (brief P2.13, P3.8, P3.9). A button confirms, so link scanners
// in mail clients can't unsubscribe people by opening the link.
export default async function UnsubscribePage({ searchParams }: Search) {
  const { type, token, confirm } = await searchParams;
  const valid = token && (type === "newsletter" || type === "replies");
  const what = type === "replies" ? "emails about replies to your comment" : "the newsletter";

  let result: { ok: boolean; message: string } | null = null;
  if (valid && confirm === "1") {
    const endpoint = type === "replies" ? `/comments/unsubscribe/${token}` : `/subscribers/unsubscribe/${token}`;
    try {
      const res = await fetch(`${API_URL}${endpoint}`, { method: "POST", cache: "no-store" });
      const data = await res.json().catch(() => ({}));
      result = { ok: res.ok, message: data.message || (res.ok ? "You have been unsubscribed." : "This link is no longer valid.") };
    } catch {
      result = { ok: false, message: "Something went wrong. Please try again later." };
    }
  }

  return (
    <main className="mx-auto max-w-lg px-4 py-24 text-center text-navy">
      <h1 className="text-3xl font-bold">Unsubscribe</h1>
      {!valid ? (
        <p className="mt-4 text-navy/70">This unsubscribe link is incomplete. Please use the link from the email.</p>
      ) : result ? (
        <p role="status" className={`mt-4 ${result.ok ? "text-navy/80" : "text-red-700"}`}>{result.message}</p>
      ) : (
        <form method="get" className="mt-6">
          <input type="hidden" name="type" value={type} />
          <input type="hidden" name="token" value={token} />
          <input type="hidden" name="confirm" value="1" />
          <p className="text-navy/70">Stop receiving {what}?</p>
          <button type="submit" className="mt-6 min-h-[44px] rounded-lg bg-navy px-6 font-semibold text-white hover:bg-navy-2">
            Yes, unsubscribe me
          </button>
        </form>
      )}
      <p className="mt-10"><Link href="/" className="underline decoration-gold underline-offset-4">Back to the homepage</Link></p>
    </main>
  );
}
