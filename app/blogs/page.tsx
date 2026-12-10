import React from "react";
import Link from "next/link";
import { getCategories, getPosts } from "@/lib/posts";
import { Search, ChevronDown, Flame } from "lucide-react";
import Footer from "@/components/Footer";
import BlogCard from "@/components/BlogCard";
import BlogHero from "@/components/BlogHero";
import InlineSubscribeCard from "@/components/InlineSubscribeCard";

export const metadata = {
  title: "Blog",
  description: "In-depth analysis on cross-border investment, regulation, and market entry across Africa — updated as the landscape shifts.",
  alternates: { canonical: "/blogs" },
};

export const revalidate = 60;

export default async function BlogsPage({ searchParams }: { searchParams: Promise<{ category?: string, sort?: string, q?: string }> }) {
  const resolvedParams = await searchParams;
  const categoryFilter = resolvedParams?.category;
  const sortParam = resolvedParams?.sort === 'popular' ? 'popular' : 'newest';
  const searchQuery = resolvedParams?.q?.trim().slice(0, 100) || '';

  // Filters use the same category list as the homepage, matched by slug (brief P1.6).
  const [fetchedPosts, categoriesList, allPublished] = await Promise.all([
    getPosts({ category: categoryFilter, sort: sortParam, search: searchQuery || undefined }),
    getCategories(),
    getPosts({ sort: 'popular', limit: 2 }),
  ]);

  if (fetchedPosts === null) {
    return (
      <div className="min-h-screen bg-white text-navy flex flex-col justify-between">
        <main className="flex-1 flex flex-col justify-center items-center p-8">
          <h1 className="text-3xl font-bold mb-4">Server Error</h1>
          <p className="text-navy/70">Failed to load posts. Please try again later.</p>
        </main>
        <Footer />
      </div>
    );
  }

  if (fetchedPosts.length === 0 && !categoryFilter && !searchQuery) {
    return (
      <div className="min-h-screen bg-white text-navy flex flex-col justify-between">
        <main className="flex-1 flex flex-col justify-center items-center p-8">
          <h1 className="text-3xl font-bold mb-4">No posts added yet</h1>
          <p className="text-navy/70">Check back soon for new insights.</p>
        </main>
        <Footer />
      </div>
    );
  }

  const filteredPosts = fetchedPosts;
  const totalCount = categoriesList.reduce((sum, c) => sum + (c.postCount || 0), 0);
  const mostReadPosts = (allPublished || []).filter((p) => (p.viewCount || 0) > 0);
  const queryString = (params: Record<string, string | undefined>) => {
    const qs = new URLSearchParams(Object.entries(params).filter(([, v]) => v) as [string, string][]).toString();
    return qs ? `/blogs?${qs}` : '/blogs';
  };
  const sortForLinks = sortParam === 'popular' ? 'popular' : undefined;
  const activeCategory = categoriesList.find((c) => c.slug === categoryFilter) || null;

  return (
    <div className="min-h-screen bg-white text-navy font-sans selection:bg-cream selection:text-navy">
      <main>
        {/* Header Section */}
        <BlogHero />

        {/* Most Read Ribbon */}
        {!categoryFilter && !searchQuery && mostReadPosts.length > 0 && (
          <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 border-b border-navy/5">
            <div className="flex items-center gap-2 mb-6 text-gold font-bold text-lg">
              <Flame className="h-5 w-5" /> Most Read
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {mostReadPosts.map((post) => (
                <div key={post._id} className="h-full">
                  <BlogCard post={post} />
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Categories / Filter and Sort Control */}
        <section className="mx-auto max-w-7xl px-4 pt-12 pb-6 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-navy/10 pb-6">
            
            <div className="flex flex-wrap items-center gap-2">
              <Link 
                href={queryString({ sort: sortForLinks })}
                className={`px-4 py-2 rounded-full font-medium text-sm transition-colors ${!categoryFilter ? 'bg-cream text-navy border border-navy/5' : 'text-navy/70 hover:bg-cream hover:text-navy'}`}
              >
                View all{totalCount ? ` (${totalCount})` : ''}
              </Link>
              {categoriesList.map((cat) => (
                <Link 
                  key={cat._id}
                  href={queryString({ category: cat.slug, sort: sortForLinks })}
                  className={`px-4 py-2 rounded-full font-medium text-sm transition-colors ${categoryFilter === cat.slug ? 'bg-cream text-navy border border-navy/5' : 'text-navy/70 hover:bg-cream hover:text-navy'}`}
                >
                  {cat.name} ({cat.postCount})
                </Link>
              ))}
            </div>

            <div className="flex items-center gap-4 w-full sm:w-auto">
              <form action="/blogs" method="get" role="search" className="relative w-full sm:w-56 group">
                {categoryFilter && <input type="hidden" name="category" value={categoryFilter} />}
                <label htmlFor="blog-search" className="sr-only">Search articles</label>
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-navy/40 h-4 w-4" aria-hidden />
                <input
                  id="blog-search"
                  type="search"
                  name="q"
                  defaultValue={searchQuery}
                  placeholder="Search articles..."
                  className="w-full min-h-[44px] pl-9 pr-3 py-2 rounded-lg border border-navy/10 bg-gray-50 text-sm focus:border-gold focus:ring-1 focus:ring-gold outline-none transition-all placeholder:text-navy/40"
                />
              </form>

              <div className="relative group">
                <div className="flex items-center gap-2 px-3 py-2 border border-navy/10 rounded-lg text-sm font-medium text-navy bg-white cursor-pointer hover:border-gold transition-colors">
                  Sort: {sortParam === 'popular' ? 'Most Popular' : 'Newest'}
                  <ChevronDown className="h-4 w-4 text-navy/50" />
                </div>
                {/* Sort Dropdown Hover */}
                <div className="absolute right-0 mt-1 w-40 bg-white border border-navy/10 rounded-lg shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-20 overflow-hidden">
                  <Link href={queryString({ category: categoryFilter, q: searchQuery || undefined })} className="block px-4 py-2 text-sm text-navy hover:bg-cream">Newest</Link>
                  <Link href={queryString({ category: categoryFilter, q: searchQuery || undefined, sort: 'popular' })} className="block px-4 py-2 text-sm text-navy hover:bg-cream">Most Popular</Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Blog Grid */}
        <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          {filteredPosts.length === 0 ? (
            <div className="text-center py-20 bg-cream/30 rounded-2xl border border-navy/5">
              <h3 className="text-2xl font-bold text-navy mb-3">{searchQuery ? `No articles match "${searchQuery}"` : 'More coming soon'}</h3>
              <p className="text-navy/70 mb-8 max-w-md mx-auto">{searchQuery ? 'Try a different word, or browse by category above.' : "We're preparing new content for this category. Subscribe to be notified when we publish."}</p>
              <div className="max-w-sm mx-auto">
                <InlineSubscribeCard location="blog" categorySlug={activeCategory?.slug} categoryName={activeCategory?.name} />
              </div>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
                {filteredPosts.map((post, idx) => {
                  return (
                    <React.Fragment key={post._id}>
                      {idx === 3 && (
                        <div className="h-full">
                          <InlineSubscribeCard location="blog" categorySlug={activeCategory?.slug} categoryName={activeCategory?.name} />
                        </div>
                      )}
                      <div className="h-full">
                        <BlogCard post={post} priority={idx < 3} />
                      </div>
                    </React.Fragment>
                  );
                })}
                {filteredPosts.length < 3 && (
                  <div key="subscribe-card-end" className="h-full">
                    <InlineSubscribeCard location="blog" categorySlug={activeCategory?.slug} categoryName={activeCategory?.name} />
                  </div>
                )}
              </div>

              <div className="mt-16 flex flex-col items-center pb-8 gap-4">
                <span className="text-sm font-medium text-navy/60">
                  {filteredPosts.length} {filteredPosts.length === 1 ? 'article' : 'articles'}{searchQuery ? ` matching "${searchQuery}"` : ''}
                </span>
              </div>
            </>
          )}
        </section>
      </main>

      <Footer />
    </div>
  );
}
