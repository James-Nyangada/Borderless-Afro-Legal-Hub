import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import Footer from "@/components/Footer";
import ArticleView from "@/components/ArticleView";
import {
  getGlossary,
  getNavigation,
  getPostOrRedirect,
  getRelatedPosts,
  authorName,
  coverAlt,
  primaryCategory,
  publishedAt,
} from "@/lib/posts";
import { SITE_NAME } from "@/lib/site";

type Params = { params: Promise<{ slug: string }> };

export const revalidate = 60;

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const { post } = await getPostOrRedirect(slug);

  if (!post) {
    return { title: "Article not found", robots: { index: false } };
  }

  const title = post.seoTitle?.trim() || post.title;
  const description = post.seoDescription?.trim() || post.excerpt || post.subtitle || `Read ${post.title} on ${SITE_NAME}.`;
  const url = `/blog/${post.slug}`;
  // Generated 1200x630 card unless a custom social image was uploaded (brief P2.17).
  const shareImage = post.ogImage || `/og/${post.slug}`;

  return {
    // Format from the brief (P1.1): "{Post title} | Borderless Afro Legal Hub"
    title: { absolute: `${title} | ${SITE_NAME}` },
    description,
    alternates: { canonical: url },
    authors: [{ name: authorName(post) }],
    openGraph: {
      type: "article",
      url,
      siteName: SITE_NAME,
      title,
      description,
      publishedTime: publishedAt(post) || undefined,
      modifiedTime: post.updatedAt,
      authors: [authorName(post)],
      section: primaryCategory(post)?.name,
      tags: post.tags,
      images: [{ url: shareImage, width: 1200, height: 630, alt: post.ogImage ? coverAlt(post) : post.title }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [shareImage],
    },
  };
}

export default async function BlogPostPage({ params }: Params) {
  const { slug } = await params;
  const { post, redirect } = await getPostOrRedirect(slug);

  // The title (and so the URL) changed after publishing: send old links to the new address.
  if (!post && redirect) permanentRedirect(`/blog/${redirect}`);
  if (!post) notFound();

  const [related, navigation, glossary] = await Promise.all([
    getRelatedPosts(post.slug, 3),
    getNavigation(post.slug),
    getGlossary(),
  ]);

  return (
    <div className="min-h-screen bg-white text-navy font-sans selection:bg-cream selection:text-navy">
      <main>
        <ArticleView post={post} related={related} navigation={navigation} glossary={glossary} />
      </main>
      <Footer />
    </div>
  );
}
