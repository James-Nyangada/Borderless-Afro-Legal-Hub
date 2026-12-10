import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import Footer from "@/components/Footer";
import BlogCard from "@/components/BlogCard";
import InlineSubscribeCard from "@/components/InlineSubscribeCard";
import RememberAudience from "@/components/RememberAudience";
import { AUDIENCES, getAudiencePaths } from "@/lib/posts";

type Params = { params: Promise<{ audience: string }> };

export const revalidate = 120;

export function generateStaticParams() {
  return AUDIENCES.map((a) => ({ audience: a.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { audience } = await params;
  const option = AUDIENCES.find((a) => a.slug === audience);
  if (!option) return { title: "Not found", robots: { index: false } };
  return {
    title: `Start here: ${option.label}`,
    description: `A curated reading path for ${option.label.toLowerCase()}s: ${option.short.toLowerCase()}.`,
    alternates: { canonical: `/start/${audience}` },
  };
}

// Curated reading path for one audience, in reading order (brief P3.1, curated in D8).
export default async function StartPage({ params }: Params) {
  const { audience } = await params;
  const option = AUDIENCES.find((a) => a.slug === audience);
  if (!option) notFound();

  const path = (await getAudiencePaths()).find((p) => p.audience === audience);
  const posts = path?.posts || [];

  return (
    <div className="min-h-screen bg-white text-navy">
      <RememberAudience audience={audience} />
      <main className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
        <Link href="/#start" className="inline-flex min-h-[44px] items-center gap-2 text-sm font-medium text-navy/70 hover:text-navy">
          <ArrowLeft className="h-4 w-4" aria-hidden /> Choose a different path
        </Link>
        <p className="mt-6 text-sm font-semibold uppercase tracking-wider text-gold">Start here</p>
        <h1 className="mt-2 text-4xl font-bold tracking-tight sm:text-5xl">{path?.label || option.label}</h1>
        <p className="mt-6 max-w-3xl whitespace-pre-line text-lg leading-relaxed text-navy/75">
          {path?.intro || `A reading path for ${option.label.toLowerCase()}s. Start with the first article and work down.`}
        </p>

        {posts.length > 0 ? (
          <ol className="mt-12 space-y-10">
            {posts.map((post, i) => (
              <li key={post._id} className="grid grid-cols-[auto_1fr] gap-5">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-navy text-lg font-bold text-gold" aria-hidden>
                  {i + 1}
                </span>
                <div className="max-w-xl">
                  <span className="sr-only">Step {i + 1}: </span>
                  <BlogCard post={post} trackFrom={{ slug: `start-${audience}`, position: i + 1 }} priority={i === 0} />
                </div>
              </li>
            ))}
          </ol>
        ) : (
          <p className="mt-12 rounded-2xl border border-dashed border-navy/20 p-8 text-center text-navy/70">
            This reading path is being put together. In the meantime, <Link href="/blogs" className="underline decoration-gold underline-offset-4">browse all articles</Link>.
          </p>
        )}

        <div className="mt-16 max-w-md">
          <InlineSubscribeCard location={`start-${audience}`} />
        </div>
      </main>
      <Footer />
    </div>
  );
}
