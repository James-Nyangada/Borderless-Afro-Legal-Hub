import type { Metadata } from "next";
import ArticleView from "@/components/ArticleView";
import { getGlossary, getPreviewPost } from "@/lib/posts";

// "Preview as reader" from the dashboard (brief D2): the real article layout for a draft.
export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Preview", robots: { index: false, follow: false } };

export default async function PreviewPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const [post, glossary] = await Promise.all([getPreviewPost(token), getGlossary()]);

  if (!post) {
    return (
      <main className="mx-auto max-w-xl px-4 py-24 text-center text-navy">
        <h1 className="text-2xl font-bold">This preview link has expired</h1>
        <p className="mt-3 text-navy/70">Open a new preview from the dashboard. Preview links last two hours.</p>
      </main>
    );
  }

  return (
    <div className="min-h-screen bg-white text-navy">
      <div className="sticky top-20 z-40 bg-gold px-4 py-2 text-center text-sm font-semibold text-navy">
        Preview ({post.status === "published" ? "published" : `not published, ${post.status}`}). Readers can&apos;t see this page.
      </div>
      <main>
        <ArticleView post={post} related={[]} navigation={{ previous: null, next: null, series: null }} glossary={glossary} preview />
      </main>
    </div>
  );
}
