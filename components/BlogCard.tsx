import Image from 'next/image';
import TrackedLink from './TrackedLink';
import NewBadge from './NewBadge';
import {
  type Post,
  authorName,
  coverAlt,
  coverImage,
  formatDate,
  primaryCategory,
  publishedAt,
  readTimeOf,
} from '@/lib/posts';

interface BlogCardProps {
  post: Post;
  /** Set on related / read-next cards so clicks are tracked as read_next_click. */
  trackFrom?: { slug: string; position: number };
  /** Load the image eagerly (for the first cards above the fold). */
  priority?: boolean;
}

export default function BlogCard({ post, trackFrom, priority = false }: BlogCardProps) {
  const image = coverImage(post);
  const name = authorName(post);
  const photo = post.authorProfile?.photo;
  const category = primaryCategory(post);
  const readTime = readTimeOf(post);
  const date = formatDate(publishedAt(post));

  return (
    <TrackedLink
      href={`/blog/${post.slug}`}
      event={trackFrom ? 'read_next_click' : undefined}
      eventProps={trackFrom ? { from_slug: trackFrom.slug, to_slug: post.slug, position: trackFrom.position } : undefined}
      className="group flex h-full w-full flex-col items-start justify-between"
      data-post-id={post._id}
    >
      <article className="flex h-full w-full flex-col">
        <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl bg-cream">
          {image ? (
            <Image
              src={image}
              alt={coverAlt(post)}
              fill
              sizes="(min-width: 1024px) 384px, (min-width: 640px) 50vw, 100vw"
              priority={priority}
              className="object-cover transition-transform duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-navy p-6 text-center">
              <span className="line-clamp-3 text-lg font-semibold text-white/90">{post.title}</span>
            </div>
          )}
        </div>

        <div className="mt-6 flex w-full flex-1 flex-col">
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <NewBadge publishedAt={publishedAt(post)} />
            {category && (
              <span className="inline-flex w-fit items-center rounded-full bg-navy/10 px-3 py-1 text-xs font-medium text-navy">
                {category.name}
              </span>
            )}
          </div>
          <h3 className="line-clamp-2 text-xl font-bold leading-7 text-navy transition-colors group-hover:text-navy-2">
            {post.title}
          </h3>
          {(post.excerpt || post.subtitle) && (
            <p className="mt-3 line-clamp-2 flex-1 text-sm leading-6 text-navy/80">{post.excerpt || post.subtitle}</p>
          )}
          <div className="mt-6 flex items-center gap-3">
            <div className="relative flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-cream text-sm font-bold text-navy">
              {photo ? (
                <Image src={photo} alt="" fill sizes="40px" className="object-cover" />
              ) : (
                <span aria-hidden>{name.charAt(0).toUpperCase()}</span>
              )}
            </div>
            <div className="text-sm font-medium leading-6">
              <span className="text-navy">{name}</span>
              {date && (
                <>
                  <span className="mx-1 font-normal text-navy/70" aria-hidden>•</span>
                  <span className="font-normal text-navy/90">{date}</span>
                </>
              )}
              {readTime && (
                <>
                  <span className="mx-1 font-normal text-navy/70" aria-hidden>•</span>
                  <span className="whitespace-nowrap font-normal text-navy/90">{readTime} min read</span>
                </>
              )}
            </div>
          </div>
        </div>
      </article>
    </TrackedLink>
  );
}
