import { authorName, getPosts, primaryCategory, publishedAt } from '@/lib/posts';
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from '@/lib/site';

export const revalidate = 3600;

const xml = (s = '') => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// RSS feed for feed readers and aggregators (brief P3.10).
export async function GET() {
  const posts = ((await getPosts({ limit: 50 })) || []);
  const items = posts
    .map((post) => {
      const url = `${SITE_URL}/blog/${post.slug}`;
      const date = publishedAt(post);
      const category = primaryCategory(post);
      return `    <item>
      <title>${xml(post.title)}</title>
      <link>${url}</link>
      <guid isPermaLink="true">${url}</guid>
      ${date ? `<pubDate>${new Date(date).toUTCString()}</pubDate>` : ''}
      <dc:creator>${xml(authorName(post))}</dc:creator>
      ${category ? `<category>${xml(category.name)}</category>` : ''}
      <description>${xml(post.seoDescription || post.excerpt || post.subtitle || '')}</description>
    </item>`;
    })
    .join('\n');

  const body = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:dc="http://purl.org/dc/elements/1.1/">
  <channel>
    <title>${xml(SITE_NAME)}</title>
    <link>${SITE_URL}</link>
    <description>${xml(SITE_DESCRIPTION)}</description>
    <language>en-gb</language>
    <atom:link href="${SITE_URL}/rss.xml" rel="self" type="application/rss+xml" />
${items}
  </channel>
</rss>`;

  return new Response(body, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } });
}
