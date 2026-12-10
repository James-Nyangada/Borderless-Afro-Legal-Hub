import type { GlossaryTerm } from './posts';

export type TocItem = { id: string; text: string; level: 2 | 3 };

const decode = (text: string) =>
  text
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&#x27;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>');

const stripTags = (html: string) => decode(html.replace(/<[^>]*>/g, '')).replace(/\s+/g, ' ').trim();

const escapeAttr = (text: string) =>
  text.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const escapeRegExp = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const slugify = (text: string) =>
  text
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60) || 'section';

/**
 * Real headings with anchors and a table of contents (brief P2.2 / P2.3).
 * Every H2/H3 gets an id; the TOC lists them in order.
 */
function addHeadingAnchors(html: string) {
  const toc: TocItem[] = [];
  const used = new Set<string>();
  const out = html.replace(/<h([23])(\s[^>]*)?>([\s\S]*?)<\/h\1>/gi, (match, level: string, attrs = '', inner: string) => {
    const text = stripTags(inner);
    if (!text) return match;
    const existing = /\sid="([^"]+)"/.exec(attrs)?.[1];
    let id = existing || slugify(text);
    if (!existing) {
      let n = 2;
      const base = id;
      while (used.has(id)) id = `${base}-${n++}`;
    }
    used.add(id);
    toc.push({ id, text, level: Number(level) as 2 | 3 });
    const cleanAttrs = existing ? attrs : `${attrs} id="${id}"`;
    return `<h${level}${cleanAttrs}><a href="#${id}" class="heading-anchor" aria-hidden="true" tabindex="-1">#</a>${inner}</h${level}>`;
  });
  return { html: out, toc };
}

// Tags whose text must never be turned into a glossary term.
const SKIP_TAGS = new Set(['a', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'code', 'pre', 'button', 'script', 'style', 'figcaption']);

/**
 * Glossary terms (brief P2.6): the first time a term appears in the body it gets a dotted
 * underline and a tooltip. The definitions are rendered once, hidden, for aria-describedby.
 */
function markGlossaryTerms(html: string, glossary: GlossaryTerm[]) {
  if (!glossary.length) return { html, used: [] as GlossaryTerm[] };

  const patterns = glossary
    .map((term) => {
      const names = [term.term, ...(term.aliases || [])].filter(Boolean).sort((a, b) => b.length - a.length);
      // Acronyms (AfCFTA, SPV) match case-sensitively; phrases match in any case.
      const flags = names.every((n) => /[A-Z]{2,}/.test(n)) ? 'g' : 'gi';
      return { term, regex: new RegExp(`(?<![\\w-])(${names.map(escapeRegExp).join('|')})(?![\\w-])`, flags) };
    })
    // Longer terms first so "holding company" wins over "company".
    .sort((a, b) => b.term.term.length - a.term.term.length);

  const used: GlossaryTerm[] = [];
  const remaining = new Set(patterns);
  const stack: string[] = [];
  const tokens = html.split(/(<[^>]+>)/);

  for (let i = 0; i < tokens.length && remaining.size > 0; i++) {
    const token = tokens[i];
    if (!token) continue;
    if (token.startsWith('<')) {
      const m = /^<\s*(\/)?\s*([a-z0-9]+)/i.exec(token);
      if (!m) continue;
      const tag = m[2].toLowerCase();
      if (!SKIP_TAGS.has(tag) || token.endsWith('/>')) continue;
      if (m[1]) {
        const idx = stack.lastIndexOf(tag);
        if (idx >= 0) stack.splice(idx, 1);
      } else {
        stack.push(tag);
      }
      continue;
    }
    if (stack.length > 0) continue;

    // Walk the text left to right, marking the earliest remaining term each time, so every term
    // is marked at its first appearance and never inside a marker already inserted.
    let out = '';
    let rest = token;
    for (;;) {
      let best: { pattern: (typeof patterns)[number]; index: number; text: string } | null = null;
      for (const pattern of remaining) {
        pattern.regex.lastIndex = 0;
        const match = pattern.regex.exec(rest);
        if (match && (!best || match.index < best.index)) best = { pattern, index: match.index, text: match[0] };
      }
      if (!best) break;
      const { term } = best.pattern;
      out +=
        rest.slice(0, best.index) +
        `<span class="glossary-term" tabindex="0" role="button" aria-expanded="false" data-term="${escapeAttr(term.slug)}" aria-describedby="glossary-${escapeAttr(term.slug)}">${best.text}</span>`;
      rest = rest.slice(best.index + best.text.length);
      remaining.delete(best.pattern);
      used.push(term);
    }
    tokens[i] = out + rest;
  }

  return { html: tokens.join(''), used };
}

export type Checklist = { index: number; title: string; items: string[] };

const CHECKLIST_RE = /<(ol|ul)([^>]*)>([\s\S]*?)<\/\1>/gi;

/** Checklists written with the editor's checklist button (Quill: li[data-list=checked|unchecked]). */
export function extractChecklists(html: string): Checklist[] {
  const lists: Checklist[] = [];
  let match: RegExpExecArray | null;
  CHECKLIST_RE.lastIndex = 0;
  while ((match = CHECKLIST_RE.exec(html))) {
    const items = Array.from(match[3].matchAll(/<li([^>]*)>([\s\S]*?)<\/li>/gi));
    if (items.length === 0 || !items.every((li) => /data-list="(un)?checked"/.test(li[1]))) continue;
    // The closest heading before the list names the checklist.
    const before = html.slice(0, match.index);
    const headings = Array.from(before.matchAll(/<h[23][^>]*>([\s\S]*?)<\/h[23]>/gi));
    const title = headings.length ? stripTags(headings[headings.length - 1][1]).replace(/^#/, '') : 'Checklist';
    lists.push({ index: lists.length + 1, title, items: items.map((li) => stripTags(li[2])).filter(Boolean) });
  }
  return lists;
}

function addChecklistDownloads(html: string, slug: string) {
  let index = 0;
  return html.replace(CHECKLIST_RE, (match, _tag, _attrs, inner: string) => {
    const items = Array.from(inner.matchAll(/<li([^>]*)>/gi));
    if (items.length === 0 || !items.every((li) => /data-list="(un)?checked"/.test(li[1]))) return match;
    index += 1;
    return `${match}<p class="checklist-download-wrap"><a class="checklist-download" href="/api/checklist/${escapeAttr(slug)}/${index}" data-checklist="${index}" download>Download this checklist (PDF)</a></p>`;
  });
}

export function processArticle(html: string, { slug, glossary = [] }: { slug: string; glossary?: GlossaryTerm[] }) {
  const withAnchors = addHeadingAnchors(html);
  const withGlossary = markGlossaryTerms(withAnchors.html, glossary);
  const finalHtml = addChecklistDownloads(withGlossary.html, slug);
  return { html: finalHtml, toc: withAnchors.toc, glossaryUsed: withGlossary.used };
}
