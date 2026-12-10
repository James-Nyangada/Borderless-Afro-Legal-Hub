import { PDFDocument, StandardFonts, rgb, type PDFFont } from 'pdf-lib';
import { extractChecklists } from '@/lib/article';
import { authorName, getPost, unescapeContent } from '@/lib/posts';
import { SITE_NAME, SITE_URL } from '@/lib/site';

export const revalidate = 3600;

const NAVY = rgb(15 / 255, 32 / 255, 66 / 255);
const GOLD = rgb(197 / 255, 160 / 255, 89 / 255);
const GREY = rgb(0.4, 0.43, 0.48);

// The standard PDF fonts only cover Latin-1; swap typographic characters they can't draw.
const pdfSafe = (text: string) =>
  text
    .replace(/[‘’]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/[–—]/g, '-')
    .replace(/…/g, '...')
    .replace(/[^\x20-\x7E\xA0-\xFF]/g, '');

function wrap(text: string, font: PDFFont, size: number, width: number) {
  const lines: string[] = [];
  let line = '';
  for (const word of text.split(/\s+/)) {
    const next = line ? `${line} ${word}` : word;
    if (font.widthOfTextAtSize(next, size) > width && line) {
      lines.push(line);
      line = word;
    } else {
      line = next;
    }
  }
  if (line) lines.push(line);
  return lines;
}

// Branded PDF of a checklist in a post (brief P3.11). Never gated behind the email signup.
export async function GET(_req: Request, { params }: { params: Promise<{ slug: string; index: string }> }) {
  const { slug, index } = await params;
  const post = await getPost(slug);
  if (!post) return new Response('Not found', { status: 404 });
  const checklist = extractChecklists(unescapeContent(post.content || '')).find((c) => c.index === Number(index));
  if (!checklist) return new Response('Not found', { status: 404 });

  const pdf = await PDFDocument.create();
  pdf.setTitle(pdfSafe(`${checklist.title} - ${post.title}`));
  pdf.setAuthor(pdfSafe(authorName(post)));
  pdf.setProducer(SITE_NAME);
  const regular = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);

  const W = 595.28; // A4
  const H = 841.89;
  const M = 56;
  const contentWidth = W - M * 2;
  let page = pdf.addPage([W, H]);
  let y = H;

  const header = () => {
    page.drawRectangle({ x: 0, y: H - 72, width: W, height: 72, color: NAVY });
    page.drawText(SITE_NAME, { x: M, y: H - 44, size: 16, font: bold, color: GOLD });
    y = H - 110;
  };
  const footer = () => {
    page.drawLine({ start: { x: M, y: 50 }, end: { x: W - M, y: 50 }, thickness: 0.5, color: GREY });
    page.drawText(pdfSafe(`${SITE_URL.replace(/^https?:\/\//, '')}/blog/${post.slug}`), { x: M, y: 36, size: 8, font: regular, color: GREY });
    page.drawText('General information only; not legal advice.', { x: W - M - regular.widthOfTextAtSize('General information only; not legal advice.', 8), y: 36, size: 8, font: regular, color: GREY });
  };
  const ensure = (needed: number) => {
    if (y - needed < 70) {
      footer();
      page = pdf.addPage([W, H]);
      header();
    }
  };

  header();
  for (const line of wrap(pdfSafe(checklist.title), bold, 22, contentWidth)) {
    page.drawText(line, { x: M, y, size: 22, font: bold, color: NAVY });
    y -= 28;
  }
  for (const line of wrap(pdfSafe(`From "${post.title}" by ${authorName(post)}`), regular, 11, contentWidth)) {
    page.drawText(line, { x: M, y, size: 11, font: regular, color: GREY });
    y -= 15;
  }
  y -= 16;

  for (const item of checklist.items) {
    const lines = wrap(pdfSafe(item), regular, 12, contentWidth - 28);
    ensure(lines.length * 17 + 12);
    page.drawRectangle({ x: M, y: y - 3, width: 12, height: 12, borderColor: GOLD, borderWidth: 1.5 });
    lines.forEach((line, i) => page.drawText(line, { x: M + 24, y: y - i * 17, size: 12, font: regular, color: NAVY }));
    y -= lines.length * 17 + 12;
  }
  footer();

  const bytes = await pdf.save();
  const filename = `${post.slug}-checklist-${index}.pdf`;
  return new Response(Buffer.from(bytes), {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="${filename}"`,
      'Cache-Control': 'public, max-age=3600',
    },
  });
}
