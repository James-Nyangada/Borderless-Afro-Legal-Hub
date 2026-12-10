import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ChevronRight, Linkedin } from "lucide-react";
import ArticleTracker from "./ArticleTracker";
import BlogCard from "./BlogCard";
import ChecklistDownloads from "./ChecklistDownloads";
import CommentSection from "./CommentSection";
import GlossaryTooltips from "./GlossaryTooltips";
import HighlightShare from "./HighlightShare";
import JsonLd from "./JsonLd";
import NewsletterSignup from "./NewsletterSignup";
import ReadingPosition from "./ReadingPosition";
import ReadingProgress from "./ReadingProgress";
import SeriesBox from "./SeriesBox";
import ShareBar from "./ShareBar";
import TableOfContents from "./TableOfContents";
import TrackedLink from "./TrackedLink";
import UsefulVote from "./UsefulVote";
import { processArticle } from "@/lib/article";
import {
  type GlossaryTerm,
  type Navigation,
  type Post,
  authorName,
  coverAlt,
  coverImage,
  formatDate,
  primaryCategory,
  publishedAt,
  readTimeOf,
  unescapeContent,
} from "@/lib/posts";
import { LOGO_PATH, SITE_NAME, SITE_URL } from "@/lib/site";

type Props = {
  post: Post;
  related: Post[];
  navigation: Navigation;
  glossary: GlossaryTerm[];
  /** Preview mode: no tracking, no comments, no votes. */
  preview?: boolean;
};

const BODY_ID = "article-body";
const DAY = 24 * 60 * 60 * 1000;

export default function ArticleView({ post, related, navigation, glossary, preview = false }: Props) {
  const name = authorName(post);
  const author = post.authorProfile;
  const category = primaryCategory(post);
  const image = coverImage(post);
  const readTime = readTimeOf(post) || 1;
  const published = publishedAt(post);
  const url = `${SITE_URL}/blog/${post.slug}`;
  // "Updated {date}" when the post was edited more than a day after publishing (brief P2.5).
  const updated =
    published && post.updatedAt && new Date(post.updatedAt).getTime() - new Date(published).getTime() > DAY
      ? post.updatedAt
      : null;

  const { html, toc, glossaryUsed } = processArticle(unescapeContent(post.content || ""), { slug: post.slug, glossary });
  const showToc = toc.length >= 3;

  // Read next (brief P2.9): next series part first, otherwise the best related post.
  const series = navigation.series;
  const seriesIndex = series ? series.parts.findIndex((p) => p.slug === post.slug) : -1;
  const nextPart = series && seriesIndex >= 0 ? series.parts[seriesIndex + 1] : undefined;
  const bestRelated = related[0];

  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    description: post.seoDescription || post.excerpt || post.subtitle || undefined,
    image: [post.ogImage || `${SITE_URL}/og/${post.slug}`, ...(image ? [image] : [])],
    datePublished: published || undefined,
    dateModified: post.updatedAt || published || undefined,
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
    articleSection: category?.name,
    keywords: post.tags?.length ? post.tags.join(", ") : undefined,
    wordCount: post.wordCount || undefined,
    author: {
      "@type": "Person",
      name,
      ...(author?.slug ? { url: `${SITE_URL}/authors/${author.slug}` } : {}),
      ...(author?.linkedin ? { sameAs: [author.linkedin] } : {}),
      ...(author?.role ? { jobTitle: author.role } : {}),
    },
    publisher: {
      "@type": "Organization",
      name: SITE_NAME,
      logo: { "@type": "ImageObject", url: `${SITE_URL}${LOGO_PATH}` },
    },
  };

  const avatar = (size: number, className = "") => (
    <div
      className={`relative shrink-0 overflow-hidden rounded-full bg-cream flex items-center justify-center font-bold text-navy ${className}`}
      style={{ width: size, height: size }}
    >
      {author?.photo ? (
        <Image src={author.photo} alt={author.photoAlt || name} fill sizes={`${size}px`} className="object-cover" />
      ) : (
        <span aria-hidden>{name.charAt(0).toUpperCase()}</span>
      )}
    </div>
  );

  return (
    <>
      {!preview && <JsonLd data={articleSchema} />}
      <ReadingProgress bodyId={BODY_ID} />
      {!preview && (
        <>
          <ArticleTracker
            postId={post._id}
            slug={post.slug}
            category={category?.slug}
            author={name}
            readTimeMinutes={readTime}
            bodyId={BODY_ID}
          />
          <ReadingPosition slug={post.slug} title={post.title} bodyId={BODY_ID} />
          <HighlightShare bodyId={BODY_ID} url={url} slug={post.slug} />
          <ChecklistDownloads bodyId={BODY_ID} slug={post.slug} category={category?.slug} />
        </>
      )}
      {glossaryUsed.length > 0 && <GlossaryTooltips terms={glossaryUsed} bodyId={BODY_ID} />}

      <article className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <div className="mx-auto max-w-[720px]">
          {/* Breadcrumbs */}
          <nav aria-label="Breadcrumb" className="mb-10 flex flex-wrap items-center gap-2 text-sm font-medium text-navy/80">
            <Link href="/" className="hover:text-navy transition-colors">Home</Link>
            <ChevronRight className="h-4 w-4" aria-hidden />
            <Link href="/blogs" className="hover:text-navy transition-colors">Blog</Link>
            {category && (
              <>
                <ChevronRight className="h-4 w-4" aria-hidden />
                <Link href={`/categories/${category.slug}`} className="hover:text-navy transition-colors">{category.name}</Link>
              </>
            )}
          </nav>

          {/* Article header (brief P2.5) */}
          <header className="mb-10">
            {category && (
              <Link
                href={`/categories/${category.slug}`}
                className="mb-6 inline-block rounded-full border border-navy/5 bg-cream px-3 py-1 text-sm font-semibold text-navy transition-colors hover:border-gold"
              >
                {category.name}
              </Link>
            )}
            <h1 className="mb-6 text-4xl font-bold leading-tight tracking-tight text-navy sm:text-5xl">{post.title}</h1>
            {(post.subtitle || post.excerpt) && (
              <p className="mb-8 text-xl leading-relaxed text-navy/70">{post.subtitle || post.excerpt}</p>
            )}
            <div className="flex items-center gap-4">
              {avatar(48)}
              <div>
                {author?.slug ? (
                  <Link href={`/authors/${author.slug}`} className="font-semibold text-navy hover:underline underline-offset-4">{name}</Link>
                ) : (
                  <div className="font-semibold text-navy">{name}</div>
                )}
                <div className="text-sm text-navy/80">
                  {published && <time dateTime={published}>{formatDate(published)}</time>}
                  {published && <span className="mx-1.5" aria-hidden>·</span>}
                  <span>{readTime} min read</span>
                  {updated && (
                    <>
                      <span className="mx-1.5" aria-hidden>·</span>
                      <span>Updated <time dateTime={updated}>{formatDate(updated)}</time></span>
                    </>
                  )}
                </div>
              </div>
            </div>
          </header>

          {series && <SeriesBox series={series} currentSlug={post.slug} />}
          {showToc && <TableOfContents items={toc} slug={post.slug} variant="mobile" />}
        </div>

        {/* One hero image with a caption (brief P1.15 / P2.5) */}
        {image && (
          <figure className="mx-auto mb-12 max-w-4xl">
            <div className="relative aspect-[16/9] w-full overflow-hidden rounded-2xl bg-cream shadow-sm">
              <Image src={image} alt={coverAlt(post)} fill priority sizes="(min-width: 896px) 896px, 100vw" className="object-cover" />
            </div>
            {post.featuredImageCaption && (
              <figcaption className="mt-3 text-center text-sm text-navy/60">{post.featuredImageCaption}</figcaption>
            )}
          </figure>
        )}

        {/* Share column | body (~68 characters wide) | table of contents */}
        <div className="lg:grid lg:grid-cols-[64px_minmax(0,720px)_minmax(0,1fr)] lg:gap-10 xl:grid-cols-[64px_minmax(0,720px)_240px] lg:justify-center">
          <div className="hidden lg:block">{!preview && <ShareBar url={url} title={post.title} slug={post.slug} bodyId={BODY_ID} />}</div>

          <div className="min-w-0">
            <div id={BODY_ID} className="article-body" dangerouslySetInnerHTML={{ __html: html }} />

            {series && <SeriesBox series={series} currentSlug={post.slug} />}

            {/* Author box (brief P2.7) */}
            <section aria-label="About the author" className="mt-14 flex flex-col gap-5 rounded-2xl bg-cream/60 p-6 sm:flex-row sm:items-start">
              {avatar(72)}
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-navy/60">Written by</p>
                <h2 className="text-lg font-bold text-navy">{name}</h2>
                {author?.role && <p className="text-sm text-navy/70">{author.role}</p>}
                {author?.shortBio && <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-navy/80">{author.shortBio}</p>}
                <div className="mt-3 flex flex-wrap gap-4 text-sm font-medium">
                  {author?.slug && (
                    <Link href={`/authors/${author.slug}`} className="text-navy underline decoration-gold underline-offset-4 hover:text-navy-2">
                      More from {name.split(" ")[0]}
                    </Link>
                  )}
                  {author?.linkedin && (
                    <a href={author.linkedin} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-navy hover:text-gold">
                      <Linkedin className="h-4 w-4" aria-hidden /> LinkedIn
                    </a>
                  )}
                </div>
              </div>
            </section>

            {!preview && (
              <UsefulVote
                postId={post._id}
                slug={post.slug}
                onShare={
                  <div className="flex gap-2">
                    <a
                      href={`https://wa.me/?text=${encodeURIComponent(`${post.title}\n${url}?utm_source=whatsapp&utm_medium=share`)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[44px] items-center rounded-full bg-navy px-5 text-sm font-semibold text-white hover:bg-navy-2"
                    >
                      Share on WhatsApp
                    </a>
                    <a
                      href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(`${url}?utm_source=linkedin&utm_medium=share`)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[44px] items-center rounded-full border border-navy/15 px-5 text-sm font-semibold text-navy hover:border-gold"
                    >
                      Share on LinkedIn
                    </a>
                  </div>
                }
              />
            )}

            {/* Read next (brief P2.9) */}
            {(nextPart || bestRelated || navigation.previous || navigation.next) && (
              <section aria-labelledby="read-next" className="mt-14">
                <h2 id="read-next" className="mb-5 text-2xl font-bold text-navy">Read next</h2>
                {nextPart ? (
                  <TrackedLink
                    href={`/blog/${nextPart.slug}`}
                    event="read_next_click"
                    eventProps={{ from_slug: post.slug, to_slug: nextPart.slug, position: "series-next" }}
                    className="block rounded-2xl border border-gold/40 bg-cream/50 p-6 transition-shadow hover:shadow-md"
                  >
                    <span className="text-sm font-semibold text-navy/70">Part {seriesIndex + 2} of {series!.parts.length}</span>
                    <span className="mt-1 block text-xl font-bold text-navy">{nextPart.title}</span>
                    {nextPart.readTime && <span className="mt-2 block text-sm text-navy/60">{nextPart.readTime} min read</span>}
                  </TrackedLink>
                ) : (
                  bestRelated && (
                    <div className="rounded-2xl border border-navy/10 p-4 sm:p-6">
                      <BlogCard post={bestRelated} trackFrom={{ slug: post.slug, position: 1 }} />
                    </div>
                  )
                )}
                {(navigation.previous || navigation.next) && (
                  <nav aria-label={`More in ${category?.name || "this category"}`} className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {navigation.previous ? (
                      <TrackedLink
                        href={`/blog/${navigation.previous.slug}`}
                        event="read_next_click"
                        eventProps={{ from_slug: post.slug, to_slug: navigation.previous.slug, position: "previous" }}
                        className="group flex min-h-[44px] items-start gap-2 rounded-xl border border-navy/10 p-4 hover:border-gold"
                      >
                        <ArrowLeft className="mt-1 h-4 w-4 shrink-0 text-gold" aria-hidden />
                        <span>
                          <span className="block text-xs font-semibold uppercase tracking-wide text-navy/60">Previous in {category?.name}</span>
                          <span className="block font-semibold text-navy">{navigation.previous.title}</span>
                        </span>
                      </TrackedLink>
                    ) : <span className="hidden sm:block" />}
                    {navigation.next && (
                      <TrackedLink
                        href={`/blog/${navigation.next.slug}`}
                        event="read_next_click"
                        eventProps={{ from_slug: post.slug, to_slug: navigation.next.slug, position: "next" }}
                        className="group flex min-h-[44px] items-start justify-end gap-2 rounded-xl border border-navy/10 p-4 text-right hover:border-gold"
                      >
                        <span>
                          <span className="block text-xs font-semibold uppercase tracking-wide text-navy/60">Next in {category?.name}</span>
                          <span className="block font-semibold text-navy">{navigation.next.title}</span>
                        </span>
                        <ArrowRight className="mt-1 h-4 w-4 shrink-0 text-gold" aria-hidden />
                      </TrackedLink>
                    )}
                  </nav>
                )}
              </section>
            )}

            {/* Newsletter named after the post's category (brief P2.10) */}
            <section aria-labelledby="article-newsletter" className="mt-14 rounded-2xl border border-gold/20 bg-gold/10 p-6 sm:p-8">
              <h2 id="article-newsletter" className="text-xl font-bold text-navy">
                {category ? `Get new ${category.name} insights by email` : "Get new insights by email"}
              </h2>
              <p className="mt-2 mb-5 text-sm text-navy/70">One email when we publish. No spam; unsubscribe any time.</p>
              {preview ? (
                <p className="text-sm text-navy/60">(Signup form appears here.)</p>
              ) : (
                <NewsletterSignup location="article" interest={category?.slug} post={post.slug} />
              )}
            </section>

            {!preview && <CommentSection postId={post._id} slug={post.slug} question={post.discussionQuestion} />}
          </div>

          <aside className="hidden xl:block">{showToc && <TableOfContents items={toc} slug={post.slug} variant="sidebar" />}</aside>
        </div>
      </article>

      {/* Mobile share bar lives outside the grid so it can be fixed to the bottom */}
      {!preview && (
        <div className="lg:hidden">
          <ShareBar url={url} title={post.title} slug={post.slug} bodyId={BODY_ID} />
        </div>
      )}
    </>
  );
}
