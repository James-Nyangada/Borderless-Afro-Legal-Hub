import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Linkedin } from "lucide-react";
import Footer from "@/components/Footer";
import BlogCard from "@/components/BlogCard";
import JsonLd from "@/components/JsonLd";
import { getAuthor, getPosts } from "@/lib/posts";
import { SITE_URL } from "@/lib/site";

type Params = { params: Promise<{ slug: string }> };

export const revalidate = 300;

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const author = await getAuthor(slug);
  if (!author) return { title: "Author not found", robots: { index: false } };
  return {
    title: author.name,
    description: author.shortBio || `Articles by ${author.name}.`,
    alternates: { canonical: `/authors/${slug}` },
    openGraph: { type: "profile", title: author.name, images: author.photo ? [author.photo] : undefined },
  };
}

// Author page, linked from the author box (brief P2.7).
export default async function AuthorPage({ params }: Params) {
  const { slug } = await params;
  const author = await getAuthor(slug);
  if (!author) notFound();
  const posts = ((await getPosts()) || []).filter((p) => p.authorProfile?._id === author._id);

  return (
    <div className="min-h-screen bg-white text-navy">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Person",
          name: author.name,
          url: `${SITE_URL}/authors/${slug}`,
          ...(author.role ? { jobTitle: author.role } : {}),
          ...(author.photo ? { image: author.photo } : {}),
          ...(author.linkedin ? { sameAs: [author.linkedin] } : {}),
        }}
      />
      <main className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <section className="flex flex-col gap-8 rounded-3xl bg-cream p-8 sm:flex-row sm:items-start sm:p-12">
          {author.photo && (
            <div className="relative h-40 w-40 shrink-0 overflow-hidden rounded-full border-4 border-white shadow-lg">
              <Image src={author.photo} alt={author.photoAlt || author.name} fill sizes="160px" priority className="object-cover" />
            </div>
          )}
          <div>
            <h1 className="text-4xl font-bold tracking-tight">{author.name}</h1>
            {author.role && <p className="mt-1 text-lg text-navy/70">{author.role}</p>}
            <div className="mt-5 max-w-3xl space-y-4 leading-relaxed text-navy/80">
              {(author.longBio || author.shortBio || "")
                .split(/\n\s*\n/)
                .filter(Boolean)
                .map((para, i) => <p key={i}>{para.trim()}</p>)}
            </div>
            {author.linkedin && (
              <a href={author.linkedin} target="_blank" rel="noopener noreferrer" className="mt-5 inline-flex min-h-[44px] items-center gap-2 font-semibold text-navy hover:text-gold">
                <Linkedin className="h-5 w-5" aria-hidden /> Connect on LinkedIn
              </a>
            )}
          </div>
        </section>

        {posts.length > 0 && (
          <section className="mt-16">
            <h2 className="mb-8 text-3xl font-bold">Articles by {author.name}</h2>
            <div className="grid grid-cols-1 gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
              {posts.map((post) => <BlogCard key={post._id} post={post} />)}
            </div>
          </section>
        )}
      </main>
      <Footer />
    </div>
  );
}
