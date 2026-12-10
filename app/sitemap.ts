import type { MetadataRoute } from 'next';
import { AUDIENCES, getCategories, getPosts } from '@/lib/posts';
import { getJurisdictions } from '@/lib/tools';
import { SITE_URL } from '@/lib/site';

export const revalidate = 3600;

// Generated from published posts and non-empty categories (brief P1.13).
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [posts, categories, jurisdictions] = await Promise.all([getPosts(), getCategories(), getJurisdictions()]);

  const staticPages: MetadataRoute.Sitemap = [
    { url: `${SITE_URL}/`, changeFrequency: 'weekly', priority: 1 },
    { url: `${SITE_URL}/blogs`, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${SITE_URL}/categories`, changeFrequency: 'weekly', priority: 0.6 },
    { url: `${SITE_URL}/about`, changeFrequency: 'monthly', priority: 0.5 },
    { url: `${SITE_URL}/contact`, changeFrequency: 'yearly', priority: 0.3 },
    { url: `${SITE_URL}/faqs`, changeFrequency: 'monthly', priority: 0.3 },
    { url: `${SITE_URL}/privacy`, changeFrequency: 'yearly', priority: 0.1 },
  ];

  const categoryPages: MetadataRoute.Sitemap = categories.map((category) => ({
    url: `${SITE_URL}/categories/${category.slug}`,
    lastModified: category.updatedAt ? new Date(category.updatedAt) : undefined,
    changeFrequency: 'weekly',
    priority: 0.6,
  }));

  const postPages: MetadataRoute.Sitemap = (posts || []).map((post) => ({
    url: `${SITE_URL}/blog/${post.slug}`,
    lastModified: new Date(post.updatedAt || post.publishDate || post.createdAt || Date.now()),
    changeFrequency: 'monthly',
    priority: 0.7,
    ...(post.featuredImages?.[0] ? { images: [post.featuredImages[0]] } : {}),
  }));

  const startPages: MetadataRoute.Sitemap = AUDIENCES.map((a) => ({
    url: `${SITE_URL}/start/${a.slug}`,
    changeFrequency: 'monthly',
    priority: 0.6,
  }));

  // Author pages, from the authors set on published posts.
  const authorSlugs = Array.from(new Set((posts || []).map((p) => p.authorProfile?.slug).filter(Boolean))) as string[];
  const authorPages: MetadataRoute.Sitemap = authorSlugs.map((slug) => ({
    url: `${SITE_URL}/authors/${slug}`,
    changeFrequency: 'monthly',
    priority: 0.4,
  }));

  const toolPages: MetadataRoute.Sitemap = jurisdictions.length
    ? [{ url: `${SITE_URL}/tools/jurisdiction-comparison`, changeFrequency: 'monthly', priority: 0.7 }]
    : [];

  return [...staticPages, ...startPages, ...toolPages, ...categoryPages, ...postPages, ...authorPages];
}
