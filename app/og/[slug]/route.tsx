import { ImageResponse } from 'next/og';
import { authorName, getPost, primaryCategory } from '@/lib/posts';
import { SITE_NAME, SITE_URL, LOGO_PATH } from '@/lib/site';

export const revalidate = 3600;

// Social share card, 1200x630: title, author, category and logo on navy (brief P2.17).
export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = await getPost(slug);
  const title = post?.title || SITE_NAME;
  const category = post ? primaryCategory(post)?.name : null;
  const author = post ? authorName(post) : null;
  const fontSize = title.length > 90 ? 52 : title.length > 60 ? 60 : 70;

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          background: '#0F2042',
          padding: '64px 72px',
          color: 'white',
          fontFamily: 'sans-serif',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`${SITE_URL}${LOGO_PATH}`} width={72} height={72} style={{ borderRadius: 36 }} alt="" />
          <div style={{ fontSize: 28, color: '#C5A059', fontWeight: 700 }}>{SITE_NAME}</div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          {category && (
            <div style={{ display: 'flex' }}>
              <div style={{ fontSize: 26, color: '#0F2042', background: '#C5A059', padding: '6px 18px', borderRadius: 999, fontWeight: 700 }}>
                {category}
              </div>
            </div>
          )}
          <div style={{ fontSize, fontWeight: 800, lineHeight: 1.15, display: 'flex' }}>{title}</div>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 26, color: 'rgba(255,255,255,0.75)' }}>
          <div style={{ display: 'flex' }}>{author ? `By ${author}` : 'Cross-Border Law Across Africa'}</div>
          <div style={{ display: 'flex', width: 120, height: 6, background: '#C5A059', marginTop: 14 }} />
        </div>
      </div>
    ),
    { width: 1200, height: 630 }
  );
}
