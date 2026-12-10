import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CheckCircle2, ArrowUpRight } from "lucide-react";
import BlogCard from "@/components/BlogCard";
import CategoryIcon from "@/components/CategoryIcon";
import JsonLd from "@/components/JsonLd";
import { AUDIENCES, getAudiencePaths, getCategories, getFounder, getPosts } from "@/lib/posts";
import AudiencePicker from "@/components/AudiencePicker";
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL, LOGO_PATH } from "@/lib/site";
import Footer from "@/components/Footer";
import LandingHero from "@/components/LandingHero";
import InlineNewsletterForm from "@/components/InlineNewsletterForm";

export const revalidate = 60;

export const metadata = {
  alternates: { canonical: "/" },
};

export default async function BlogHome() {
  const [latestPosts, featuredPosts, categories, founder, audiencePaths] = await Promise.all([
    getPosts({ limit: 6 }),
    getPosts({ featured: true, limit: 3 }),
    getCategories(),
    getFounder(),
    getAudiencePaths(),
  ]);

  const recentPosts = latestPosts || [];
  // Editor's Picks come from the "Editor's Pick" flag in the dashboard, not a fixed list.
  const editorsPicks = featuredPosts || [];

  const organizationSchema = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: SITE_NAME,
    url: SITE_URL,
    logo: `${SITE_URL}${LOGO_PATH}`,
    description: SITE_DESCRIPTION,
    ...(founder ? { founder: { "@type": "Person", name: founder.name, ...(founder.linkedin ? { sameAs: [founder.linkedin] } : {}) } } : {}),
  };

  return (
    <div className="min-h-screen bg-white text-navy font-sans selection:bg-cream selection:text-navy">
      <JsonLd data={organizationSchema} />
      <main>
        {/* Hero Section */}
        <LandingHero />

        {/* "I am a..." (brief P3.1) */}
        <AudiencePicker options={AUDIENCES} paths={audiencePaths} />

        {/* Trust Strip */}
        <section className="border-b border-gray-100 bg-gray-50/50 py-4">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-center gap-6 text-sm font-medium text-navy/70">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-gold" />
              <span>Insights by Ian Mathenge, Advocate of the High Court of Kenya</span>
            </div>
            <span className="hidden sm:block text-gray-300">•</span>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-gold" />
              <span>Navigating Cross-Border Legal Complexity</span>
            </div>
            <span className="hidden sm:block text-gray-300">•</span>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-gold" />
              <span>Trusted by Founders & Investors</span>
            </div>
          </div>
        </section>

        {/* Browse by Category: same list as the blog filters; empty categories are hidden (P1.6, P1.7) */}
        {categories.length > 0 && (
          <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
            <h2 className="mb-8 text-3xl font-bold text-navy text-center sm:text-left">
              What We Cover
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {categories.map((cat) => (
                <Link key={cat._id} href={`/categories/${cat.slug}`} className="flex flex-col p-6 bg-white border border-gray-100 rounded-2xl hover:border-gold hover:shadow-md transition-all group items-start text-left">
                  <div className="h-12 w-12 rounded-full bg-navy/5 flex items-center justify-center mb-4 group-hover:bg-gold/10 transition-colors shrink-0">
                    <CategoryIcon category={cat} className="h-6 w-6 text-navy group-hover:text-gold transition-colors" />
                  </div>
                  <h3 className="text-lg font-bold text-navy mb-2">{cat.name}</h3>
                  {cat.description && <p className="text-sm text-navy/70 leading-relaxed mb-3">{cat.description}</p>}
                  <span className="mt-auto text-xs font-medium text-navy/60">
                    {cat.postCount} {cat.postCount === 1 ? 'article' : 'articles'}
                  </span>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Editor's Picks */}
        {editorsPicks.length > 0 && (
          <section className="bg-navy py-16">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <div className="flex items-center justify-between mb-10">
                <h2 className="text-3xl font-bold text-white">
                  Editor's Picks
                </h2>
                <Link href="/blogs" className="hidden sm:flex items-center gap-2 text-gold hover:text-white transition-colors text-sm font-medium">
                  View all articles <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
              <div className="grid grid-cols-1 gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
                {editorsPicks.map((post) => (
                  <div key={post._id} className="bg-white rounded-2xl p-4 transition-transform hover:-translate-y-1">
                    <BlogCard post={post} />
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Inline Subscribe */}
        <section id="newsletter" className="bg-gold py-12 border-y border-navy/10 scroll-mt-24">
          <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 text-center">
            <h3 className="text-2xl font-bold text-navy mb-4">Stay ahead of Africa's evolving legal landscape</h3>
            <p className="text-navy/80 mb-6">Get premium regulatory insights and cross-border analysis delivered directly to your inbox.</p>
            <InlineNewsletterForm />
          </div>
        </section>

        {/* Recent Posts Section */}
        {recentPosts.length > 0 && (
          <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
            <h2 className="mb-10 text-3xl font-bold text-navy">
              Latest Insights
            </h2>
            <div className="grid grid-cols-1 gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
              {recentPosts.map((post) => (
                <BlogCard key={post._id} post={post} />
              ))}
            </div>
            
            <div className="mt-16 flex justify-center">
              <Link href="/blogs" className="rounded-lg bg-navy/5 px-6 py-3 text-base font-semibold text-navy hover:bg-navy/10 focus:outline-none focus:ring-2 focus:ring-navy focus:ring-offset-2 transition-colors">
                View All Articles
              </Link>
            </div>
          </section>
        )}

        {/* About Author Teaser */}
        <section className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8 mb-12">
          <div className="bg-cream rounded-3xl p-8 sm:p-12 flex flex-col md:flex-row items-center gap-8 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-gold/10 rounded-full blur-3xl -mr-20 -mt-20"></div>
            
            {/* Photo comes from the founder's author profile, never the logo (brief P1.9) */}
            {founder?.photo && (
              <div className="relative h-32 w-32 shrink-0 rounded-full overflow-hidden border-4 border-white shadow-lg bg-navy">
                <Image src={founder.photo} alt={founder.photoAlt || founder.name} fill sizes="128px" className="object-cover" />
              </div>
            )}
            
            <div className="relative z-10 text-center md:text-left">
              <h2 className="text-2xl font-bold text-navy mb-2">About the Founder</h2>
              <p className="text-navy/70 leading-relaxed mb-6">
                {founder?.shortBio ||
                  "Borderless Legal Hub is founded and edited by Ian Mwiti Mathenge, a corporate lawyer admitted to practice in New York and Kenya, working at the intersection of international capital markets and cross-border corporate execution."}
              </p>
              <Link href="/about#about-founder" className="inline-flex items-center gap-2 font-semibold text-navy hover:text-gold transition-colors">
                Read full bio <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </section>

      </main>

      <Footer />
    </div>
  );
}

