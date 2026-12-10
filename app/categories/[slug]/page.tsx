import Link from "next/link";
import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import Footer from "@/components/Footer";
import BlogCard from "@/components/BlogCard";
import CategoryIcon from "@/components/CategoryIcon";
import InlineSubscribeCard from "@/components/InlineSubscribeCard";
import { getCategories, getCategoryRedirect, getPosts } from "@/lib/posts";
import { SITE_NAME } from "@/lib/site";

type Params = { params: Promise<{ slug: string }> };

export const revalidate = 60;

// Only categories with at least one published post exist as pages (brief P1.7).
async function loadCategory(slug: string) {
  const categories = await getCategories();
  return categories.find((c) => c.slug === slug) ?? null;
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const category = await loadCategory(slug);
  if (!category) return { title: "Category not found", robots: { index: false } };

  const description = category.description || `Articles on ${category.name} from ${SITE_NAME}.`;
  return {
    title: category.name,
    description,
    alternates: { canonical: `/categories/${category.slug}` },
    openGraph: { title: `${category.name} | ${SITE_NAME}`, description, url: `/categories/${category.slug}` },
  };
}

export default async function CategoryPage({ params }: Params) {
  const { slug } = await params;
  const category = await loadCategory(slug);
  if (!category) {
    // Renamed in the dashboard: old links get a permanent redirect (brief D7).
    const moved = await getCategoryRedirect(slug);
    if (moved) permanentRedirect(`/categories/${moved}`);
    notFound();
  }

  const posts = (await getPosts({ category: category.slug })) || [];
  if (posts.length === 0) notFound();

  return (
    <div className="min-h-screen bg-white text-navy font-sans selection:bg-cream selection:text-navy flex flex-col justify-between">
      <main className="pb-24">
        <section className="px-4 pt-12 pb-12 sm:px-6 lg:px-8 max-w-7xl mx-auto">
          <Link href="/categories" className="inline-flex min-h-[44px] items-center gap-2 text-sm font-medium text-navy/70 hover:text-navy">
            <ArrowLeft className="h-4 w-4" aria-hidden /> All categories
          </Link>
          <div className="mt-6 flex flex-col gap-6 sm:flex-row sm:items-center">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-navy/5">
              <CategoryIcon category={category} className="h-8 w-8 text-navy" />
            </div>
            <div>
              <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-navy">{category.name}</h1>
              <p className="mt-2 text-sm font-medium text-navy/60">
                {posts.length} {posts.length === 1 ? "article" : "articles"}
              </p>
            </div>
          </div>
          {category.description && (
            <p className="mt-6 max-w-3xl text-lg leading-relaxed text-navy/70">{category.description}</p>
          )}
        </section>

        <section className="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
          <div className="grid grid-cols-1 gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {posts.map((post, idx) => (
              <BlogCard key={post._id} post={post} priority={idx < 3} />
            ))}
            <InlineSubscribeCard location="category" categorySlug={category.slug} categoryName={category.name} />
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
