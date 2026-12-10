import Link from "next/link";
import { Zap, ArrowRight } from "lucide-react";
import Footer from "@/components/Footer";
import InlineSubscribeCard from "@/components/InlineSubscribeCard";
import CategoryIcon from "@/components/CategoryIcon";
import { getCategories, getPosts } from "@/lib/posts";

export const metadata = {
  title: "Categories",
  description: "Browse articles and insights by topic: cross-border capital, entity formation, relocation and more.",
  alternates: { canonical: "/categories" },
};

export const revalidate = 60;

export default async function CategoriesPage() {
  // Only categories with published posts are listed (brief P1.7).
  const [categories, posts] = await Promise.all([getCategories(), getPosts()]);

  const categoryData = categories.map((cat) => {
    // Posts arrive newest first, so the first match is the latest article.
    const latest = (posts || []).find((p) => p.categories?.some((c) => c._id === cat._id));
    return {
      ...cat,
      articleCount: cat.postCount || 0,
      latestArticle: latest ? latest.title : null,
    };
  });

  // Sort categories by article count to give visual hierarchy
  const maxArticles = Math.max(...categoryData.map(c => c.articleCount), 0);

  return (
    <div className="min-h-screen bg-white text-navy font-sans selection:bg-cream selection:text-navy flex flex-col justify-between">
      <main className="pb-24 pt-8">
        {/* Header Section */}
        <section className="px-4 py-16 text-center max-w-4xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-gold/10 text-gold-dark rounded-full text-sm font-semibold mb-8 border border-gold/20">
            <Zap className="w-4 h-4 fill-current" />
            Explore Topics
          </div>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-navy mb-6 tracking-tight">
            Categories
          </h1>
          <p className="text-xl text-navy/70 leading-relaxed max-w-2xl mx-auto mb-8">
            Browse our articles and insights by category for founders, investors, and legal professionals.
          </p>
          <Link href="/blogs" className="inline-flex items-center gap-2 text-gold font-semibold hover:text-gold-dark transition-colors border-b-2 border-gold/30 hover:border-gold pb-1">
            Not sure where to start? Browse everything <ArrowRight className="w-4 h-4" />
          </Link>
        </section>

        {/* Categories Cards */}
        <section className="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 items-stretch">
            {categoryData.length > 0 ? (
              <>
                {categoryData.map((category) => {
                  const isMostActive = category.articleCount > 0 && category.articleCount === maxArticles;
                  
                  return (
                    <div key={category._id} className={`flex flex-col bg-white rounded-2xl p-8 shadow-sm border border-navy/10 hover:shadow-md transition-all duration-300 group relative overflow-hidden ${isMostActive ? 'ring-2 ring-gold/20 shadow-lg scale-[1.02]' : ''}`}>
                      {/* Duotone Header / Icon treatment */}
                      <div className="w-14 h-14 bg-navy/5 text-navy rounded-2xl flex items-center justify-center mb-6 transition-transform group-hover:scale-110">
                        <CategoryIcon category={category} className="w-7 h-7" />
                      </div>
                      
                      {isMostActive && (
                        <span className="absolute top-8 right-8 text-[10px] uppercase tracking-wider font-bold bg-gold/10 text-gold-dark px-2 py-1 rounded-sm border border-gold/20">
                          Most Popular
                        </span>
                      )}

                      <h3 className="text-2xl font-bold text-navy mb-2 group-hover:text-gold transition-colors">
                        {category.name}
                      </h3>
                      
                      <div className="text-sm font-medium text-navy/50 mb-4">
                        {category.articleCount} {category.articleCount === 1 ? 'article' : 'articles'}
                      </div>

                      <p className="text-navy/70 leading-relaxed mb-6 flex-grow">
                        {category.description || `Explore all articles related to ${category.name}.`}
                      </p>

                      {category.latestArticle && (
                        <div className="mb-6 pt-6 border-t border-navy/5">
                          <p className="text-xs font-semibold text-navy/40 uppercase tracking-wider mb-2">Latest Article</p>
                          <p className="text-sm text-navy/80 line-clamp-2 font-medium">
                            "{category.latestArticle}"
                          </p>
                        </div>
                      )}

                      <Link href={`/categories/${category.slug}`} className="inline-flex items-center justify-center px-6 py-3 rounded-lg border border-navy/20 text-navy hover:bg-navy hover:text-white font-semibold transition-colors w-full mt-auto">
                        View {category.name}
                      </Link>
                    </div>
                  );
                })}
                {/* Newsletter fill in the remaining grid spot */}
                <div className="h-full">
                  <InlineSubscribeCard location="categories" />
                </div>
              </>
            ) : (
              <div className="col-span-full text-center py-12 text-navy/70">
                New articles are on the way. Subscribe below to hear when they are published.
              </div>
            )}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
