import { API_URL, getJSON } from './api';

export type Author = {
  _id: string;
  name: string;
  slug?: string;
  photo?: string;
  photoAlt?: string;
  shortBio?: string;
  longBio?: string;
  linkedin?: string;
  role?: string;
  isFounder?: boolean;
};

export type Category = {
  _id: string;
  name: string;
  slug: string;
  description?: string;
  icon?: string;
  postCount?: number;
  updatedAt?: string;
};

export type Post = {
  _id: string;
  slug: string;
  title: string;
  status?: 'draft' | 'published' | 'scheduled';
  subtitle?: string;
  excerpt?: string;
  content?: string;
  author?: string;
  authorProfile?: Author | null;
  categories?: Category[];
  tags?: string[];
  featuredImages?: string[];
  featuredImageAlt?: string;
  featuredImageCaption?: string;
  ogImage?: string;
  discussionQuestion?: string;
  series?: Series | null;
  seriesPart?: number;
  usefulYes?: number;
  usefulNo?: number;
  readTime?: number;
  wordCount?: number;
  viewCount?: number;
  featured?: boolean;
  seoTitle?: string;
  seoDescription?: string;
  publishDate?: string;
  createdAt?: string;
  updatedAt?: string;
};

export type Series = { _id: string; title: string; slug: string; description?: string };

export type GlossaryTerm = { _id: string; term: string; slug: string; aliases?: string[]; shortDefinition: string; link?: string };

export type Navigation = {
  previous: Post | null;
  next: Post | null;
  series: (Series & { parts: Pick<Post, '_id' | 'title' | 'slug' | 'seriesPart' | 'readTime'>[] }) | null;
};

export type AudiencePath = { audience: string; label: string; intro?: string; posts: Post[] };

export const AUDIENCES: { slug: string; label: string; short: string }[] = [
  { slug: 'diaspora-investor', label: 'Diaspora investor', short: 'Investing back home from abroad' },
  { slug: 'fund-manager', label: 'Fund manager / institutional investor', short: 'Allocating to African markets' },
  { slug: 'founder', label: 'Founder expanding across Africa', short: 'Setting up or expanding a business' },
];

type PostQuery = {
  category?: string;
  limit?: number;
  featured?: boolean;
  sort?: 'newest' | 'popular';
  search?: string;
};

export async function getPosts(query: PostQuery = {}): Promise<Post[] | null> {
  const params = new URLSearchParams();
  if (query.category) params.set('category', query.category);
  if (query.limit) params.set('limit', String(query.limit));
  if (query.featured) params.set('featured', 'true');
  if (query.sort === 'popular') params.set('sort', 'popular');
  if (query.search) params.set('search', query.search);
  const qs = params.toString();
  const res = await getJSON(`/posts${qs ? `?${qs}` : ''}`);
  return res ? (res.data?.posts as Post[]) : null;
}

export async function getPost(slug: string): Promise<Post | null> {
  const res = await getJSON(`/posts/${encodeURIComponent(slug)}`);
  return res?.data?.post ?? null;
}

/** A post, or the slug it moved to when its old URL is requested. */
export async function getPostOrRedirect(slug: string): Promise<{ post: Post | null; redirect: string | null }> {
  const res = await getJSON(`/posts/${encodeURIComponent(slug)}`);
  return { post: res?.data?.post ?? null, redirect: res?.data?.redirect ?? null };
}

export async function getPreviewPost(token: string): Promise<Post | null> {
  const res = await getJSON(`/posts/preview/${encodeURIComponent(token)}`, 0);
  return res?.data?.post ?? null;
}

export async function getNavigation(slug: string): Promise<Navigation> {
  const res = await getJSON(`/posts/${encodeURIComponent(slug)}/navigation`);
  return res?.data ?? { previous: null, next: null, series: null };
}

export async function getGlossary(): Promise<GlossaryTerm[]> {
  const res = await getJSON('/glossary', 300);
  return res?.data?.items ?? [];
}

export async function getAudiencePaths(): Promise<AudiencePath[]> {
  const res = await getJSON('/audiences', 120);
  return res?.data?.items ?? [];
}

export async function getAuthor(slug: string): Promise<Author | null> {
  const res = await getJSON(`/authors/${encodeURIComponent(slug)}`, 300);
  return res?.data?.author ?? null;
}

export async function getCategoryRedirect(slug: string): Promise<string | null> {
  const res = await getJSON(`/categories/${encodeURIComponent(slug)}`);
  return res?.data?.redirect ?? null;
}

export async function getRelatedPosts(slug: string, limit = 3): Promise<Post[]> {
  const res = await getJSON(`/posts/${encodeURIComponent(slug)}/related?limit=${limit}`);
  return res?.data?.posts ?? [];
}

/** Categories with at least one published post (brief P1.7), in dashboard order. */
export async function getCategories(): Promise<Category[]> {
  const res = await getJSON('/categories?nonEmpty=true');
  return res?.data?.categories ?? [];
}

export async function getFounder(): Promise<Author | null> {
  const res = await getJSON('/authors?founder=true', 300);
  return res?.data?.authors?.[0] ?? null;
}

export const authorName = (post: Post) => post.authorProfile?.name || post.author || 'Borderless Afro Legal Hub';

export const primaryCategory = (post: Post): Category | null =>
  post.categories && post.categories.length > 0 && typeof post.categories[0] === 'object' ? post.categories[0] : null;

export const coverImage = (post: Post) => post.featuredImages?.[0] || null;

/** Alt text from the dashboard, falling back to the post title (brief P1.14). */
export const coverAlt = (post: Post) => post.featuredImageAlt?.trim() || post.title;

export const publishedAt = (post: Post) => post.publishDate || post.createdAt || null;

export const formatDate = (value?: string | null) =>
  value ? new Date(value).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '';

/** Stored read time, with a fallback for posts saved before it existed. */
export const readTimeOf = (post: Post) => {
  if (post.readTime) return post.readTime;
  if (post.content) {
    const words = post.content.replace(/<[^>]*>/g, ' ').trim().split(/\s+/).filter(Boolean).length;
    return Math.max(1, Math.ceil(words / 200));
  }
  return null;
};

/** Undo the HTML escaping that older dashboard saves applied to post bodies. */
export const unescapeContent = (html = '') =>
  html
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#x27;/g, "'")
    .replace(/&#39;/g, "'")
    .replace(/&#x2F;/g, '/')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&');

export { API_URL };
