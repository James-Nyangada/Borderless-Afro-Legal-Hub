'use client';

import { useCallback, useEffect, useId, useState } from 'react';
import { MessageSquare, ThumbsUp, AlertTriangle, CornerDownRight, RefreshCw, CheckCircle2 } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { API_URL } from '@/lib/api';
import { track } from '@/lib/analytics';

interface CommentType {
  _id: string;
  name: string;
  text: string;
  likes: number;
  replyTo?: string;
  createdAt: string;
  isAuthor?: boolean;
}

interface CommentSectionProps {
  postId: string;
  slug: string;
  /** The author's discussion question (brief P2.11). */
  question?: string;
}

// Counts below this are hidden; the call to action shows instead (brief P1.10).
const MIN_VISIBLE_COUNT = 3;
const LOAD_TIMEOUT_MS = 10000;

type LoadState = 'loading' | 'ready' | 'error';
type FormState = { name: string; email: string; text: string; website: string; notifyReplies: boolean };
const EMPTY_FORM: FormState = { name: '', email: '', text: '', website: '', notifyReplies: true };

export default function CommentSection({ postId, slug, question }: CommentSectionProps) {
  const [comments, setComments] = useState<CommentType[]>([]);
  const [loadState, setLoadState] = useState<LoadState>('loading');
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [likedComments, setLikedComments] = useState<string[]>([]);
  const [formData, setFormData] = useState<FormState>(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<{ type: 'success' | 'error' | null; message: string; forReply?: string | null }>({
    type: null,
    message: '',
  });

  useEffect(() => {
    try {
      const storedLikes = localStorage.getItem('likedComments');
      if (storedLikes) setLikedComments(JSON.parse(storedLikes));
    } catch {}
  }, []);

  // Fails with a visible error and a retry button instead of loading forever (brief P1.3).
  const fetchComments = useCallback(async () => {
    setLoadState('loading');
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), LOAD_TIMEOUT_MS);
    try {
      const res = await fetch(`${API_URL}/comments/post/${postId}`, { signal: controller.signal, cache: 'no-store' });
      if (!res.ok) throw new Error(`Status ${res.status}`);
      const data = await res.json();
      setComments(data.data?.comments || []);
      setLoadState('ready');
    } catch (error) {
      console.error('Error fetching comments:', error);
      setLoadState('error');
    } finally {
      clearTimeout(timeout);
    }
  }, [postId]);

  useEffect(() => {
    fetchComments();
  }, [fetchComments]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const target = e.target as HTMLInputElement;
    setFormData({ ...formData, [target.name]: target.type === 'checkbox' ? target.checked : target.value });
  };

  const handleSubmit = async (e: React.FormEvent, parentId?: string) => {
    e.preventDefault();
    setSubmitting(true);
    setSubmitStatus({ type: null, message: '' });

    try {
      const res = await fetch(`${API_URL}/comments/post/${postId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...formData, replyTo: parentId || undefined }),
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        setSubmitStatus({ type: 'error', message: data.message || 'Your comment could not be posted. Please try again.', forReply: parentId || null });
        return;
      }

      track('comment_submit', { slug, is_reply: Boolean(parentId) });
      setFormData({ ...EMPTY_FORM, name: formData.name, email: formData.email, notifyReplies: formData.notifyReplies });
      setReplyingTo(null);
      setSubmitStatus({
        type: 'success',
        message: data.data?.held
          ? 'Thanks. Your comment will appear once it has been reviewed.'
          : parentId ? 'Thanks, your reply is posted.' : 'Thanks, your comment is posted.',
      });
      if (data.data?.comment) {
        setComments((prev) => [data.data.comment, ...prev]);
      } else {
        fetchComments();
      }
    } catch {
      setSubmitStatus({ type: 'error', message: 'We could not reach the server. Check your connection and try again.', forReply: parentId || null });
    } finally {
      setSubmitting(false);
    }
  };

  const handleLike = async (commentId: string) => {
    try {
      const isLiked = likedComments.includes(commentId);
      const action = isLiked ? 'unlike' : 'like';

      const res = await fetch(`${API_URL}/comments/${commentId}/like`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action }),
      });

      if (res.ok) {
        setComments((prev) =>
          prev.map((c) =>
            c._id === commentId ? { ...c, likes: action === 'unlike' ? Math.max(0, c.likes - 1) : c.likes + 1 } : c
          )
        );
        const next = isLiked ? likedComments.filter((id) => id !== commentId) : [...likedComments, commentId];
        setLikedComments(next);
        localStorage.setItem('likedComments', JSON.stringify(next));
      }
    } catch (error) {
      console.error('Error toggling like:', error);
    }
  };

  const handleReport = async (commentId: string) => {
    try {
      const res = await fetch(`${API_URL}/comments/${commentId}/report`, { method: 'PATCH' });
      if (res.ok) {
        toast.success('Thanks. The comment has been reported for review.');
      }
    } catch (error) {
      console.error('Error reporting comment:', error);
    }
  };

  // Threads are one level deep. Older replies-to-replies are shown under their top-level comment.
  const byId = new Map(comments.map((c) => [c._id, c]));
  const rootOf = (comment: CommentType) => {
    let current = comment;
    const seen = new Set<string>();
    while (current.replyTo && byId.has(current.replyTo) && !seen.has(current._id)) {
      seen.add(current._id);
      current = byId.get(current.replyTo)!;
    }
    return current;
  };
  // A reply whose parent was deleted is shown as a top-level comment rather than lost.
  const rootComments = comments.filter((c) => !c.replyTo || !byId.has(c.replyTo));
  const getReplies = (rootId: string) =>
    comments
      .filter((c) => c.replyTo && c._id !== rootId && rootOf(c)._id === rootId)
      .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());

  const formId = useId();

  const renderCommentForm = (parentId?: string) => {
    const showStatus = submitStatus.type && (submitStatus.type === 'success' ? !parentId : (submitStatus.forReply || undefined) === parentId);
    const idPrefix = `${formId}-${parentId || 'root'}`;
    return (
      <form onSubmit={(e) => handleSubmit(e, parentId)} className="mt-4 bg-gray-50 p-4 rounded-xl border border-gray-100">
        <h4 className="text-sm font-semibold text-navy mb-3">
          {parentId ? 'Write a reply' : 'Leave a comment'}
        </h4>

        {showStatus && (
          <div
            role={submitStatus.type === 'error' ? 'alert' : 'status'}
            className={`mb-4 flex items-start gap-2 p-3 rounded-md text-sm ${submitStatus.type === 'success' ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-700'}`}
          >
            {submitStatus.type === 'success' && <CheckCircle2 className="h-4 w-4 mt-0.5 shrink-0" aria-hidden />}
            {submitStatus.message}
          </div>
        )}

        {/* Honeypot (brief P1.3): hidden from people and screen readers; bots fill it in. */}
        <div aria-hidden="true" className="absolute -left-[10000px] h-px w-px overflow-hidden">
          <label htmlFor={`${idPrefix}-website`}>Website</label>
          <input id={`${idPrefix}-website`} type="text" name="website" tabIndex={-1} autoComplete="off" value={formData.website} onChange={handleInputChange} />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <div>
            <label htmlFor={`${idPrefix}-name`} className="block text-xs text-gray-600 mb-1">Name *</label>
            <input
              id={`${idPrefix}-name`}
              type="text"
              name="name"
              required
              maxLength={80}
              autoComplete="name"
              value={formData.name}
              onChange={handleInputChange}
              className="w-full min-h-[44px] rounded-md border border-gray-200 shadow-sm focus:border-gold focus:outline-none focus:ring focus:ring-gold/20 text-sm px-3 py-2"
            />
          </div>
          <div>
            <label htmlFor={`${idPrefix}-email`} className="block text-xs text-gray-600 mb-1">Email * <span className="text-gray-500 font-normal">(never shown publicly)</span></label>
            <input
              id={`${idPrefix}-email`}
              type="email"
              name="email"
              required
              autoComplete="email"
              value={formData.email}
              onChange={handleInputChange}
              className="w-full min-h-[44px] rounded-md border border-gray-200 shadow-sm focus:border-gold focus:outline-none focus:ring focus:ring-gold/20 text-sm px-3 py-2"
            />
          </div>
        </div>
        <div className="mb-4">
          <label htmlFor={`${idPrefix}-text`} className="block text-xs text-gray-600 mb-1">{parentId ? 'Reply *' : 'Comment *'}</label>
          <textarea
            id={`${idPrefix}-text`}
            name="text"
            required
            rows={3}
            maxLength={5000}
            value={formData.text}
            onChange={handleInputChange}
            className="w-full rounded-md border border-gray-200 shadow-sm focus:border-gold focus:outline-none focus:ring focus:ring-gold/20 text-sm px-3 py-2"
          ></textarea>
        </div>
        <label className="mb-4 flex items-start gap-2 text-sm text-gray-700">
          <input
            type="checkbox"
            name="notifyReplies"
            checked={formData.notifyReplies}
            onChange={handleInputChange}
            className="mt-0.5 h-4 w-4 rounded border-gray-300 text-navy focus:ring-gold"
          />
          <span>Email me when someone replies <span className="text-gray-500">(unsubscribe any time)</span></span>
        </label>
        <div className="flex justify-end gap-2">
          {parentId && (
            <button
              type="button"
              onClick={() => setReplyingTo(null)}
              className="min-h-[44px] px-4 py-2 text-sm text-gray-600 hover:text-gray-800 transition-colors"
            >
              Cancel
            </button>
          )}
          <button
            type="submit"
            disabled={submitting}
            className="min-h-[44px] bg-navy hover:bg-navy-2 text-white px-5 py-2 rounded-md text-sm font-medium transition-colors disabled:opacity-70"
          >
            {submitting ? 'Posting…' : parentId ? 'Post reply' : 'Post comment'}
          </button>
        </div>
      </form>
    );
  };

  const renderCommentItem = (comment: CommentType, depth = 0) => {
    const replies = depth === 0 ? getReplies(comment._id) : [];
    const liked = likedComments.includes(comment._id);

    return (
      <div key={comment._id} className={`mt-6 ${depth > 0 ? 'ml-4 md:ml-12 border-l-2 border-gray-100 pl-4 md:pl-6' : ''}`}>
        <div className="flex items-start gap-4">
          <div className="h-10 w-10 rounded-full bg-cream flex items-center justify-center shrink-0" aria-hidden>
            <span className="text-navy font-bold text-lg">{comment.name.charAt(0).toUpperCase()}</span>
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between mb-1 gap-2">
              <h4 className="flex min-w-0 items-center gap-2 font-semibold text-navy">
                <span className="truncate">{comment.name}</span>
                {comment.isAuthor && (
                  <span className="shrink-0 rounded-full bg-navy px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide text-gold">Author</span>
                )}
              </h4>
              <time dateTime={comment.createdAt} className="text-xs text-gray-500 shrink-0">
                {new Date(comment.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
              </time>
            </div>
            <p className="text-gray-700 text-sm mb-2 whitespace-pre-wrap">{comment.text}</p>

            <div className="flex items-center gap-2 text-xs text-gray-600">
              <button
                onClick={() => handleLike(comment._id)}
                aria-pressed={liked}
                className={`min-h-[44px] flex items-center gap-1.5 px-1 transition-colors group ${liked ? 'text-gold' : 'hover:text-gold'}`}
              >
                <ThumbsUp className={`h-3.5 w-3.5 ${liked ? 'fill-gold text-gold' : 'group-hover:fill-gold/20'}`} aria-hidden />
                <span className="font-medium">
                  {comment.likes > 0 ? `${comment.likes} ${comment.likes === 1 ? 'Like' : 'Likes'}` : 'Like'}
                </span>
              </button>

              {/* One level of replies only */}
              {depth === 0 && (
                <button
                  onClick={() => {
                    setSubmitStatus({ type: null, message: '' });
                    setReplyingTo(replyingTo === comment._id ? null : comment._id);
                  }}
                  className="min-h-[44px] flex items-center gap-1 px-1 hover:text-navy transition-colors"
                >
                  <CornerDownRight className="h-3.5 w-3.5" aria-hidden /> Reply
                </button>
              )}

              <button
                onClick={() => handleReport(comment._id)}
                className="min-h-[44px] flex items-center gap-1 px-1 hover:text-red-600 transition-colors ml-auto"
                title="Report inappropriate comment"
              >
                <AlertTriangle className="h-3.5 w-3.5" aria-hidden /> Report
              </button>
            </div>

            {replyingTo === comment._id && <div className="mt-2">{renderCommentForm(comment._id)}</div>}
          </div>
        </div>

        {replies.length > 0 && <div className="mt-2">{replies.map((reply) => renderCommentItem(reply, depth + 1))}</div>}
      </div>
    );
  };

  const showCount = loadState === 'ready' && comments.length >= MIN_VISIBLE_COUNT;

  return (
    <section aria-labelledby="comments-heading" className="border-t border-gray-100 pt-10 mt-16">
      <div className="flex items-center gap-2 mb-2">
        <MessageSquare className="h-5 w-5 text-gold" aria-hidden />
        <h2 id="comments-heading" className="text-2xl font-bold text-navy">
          {showCount ? `Comments (${comments.length})` : 'Join the discussion'}
        </h2>
      </div>
      <p className="mb-6 text-base text-navy/80">{question?.trim() || "What's your experience with this?"}</p>

      {!replyingTo && renderCommentForm()}

      {loadState === 'loading' && (
        <div className="py-8 text-center text-gray-500 text-sm" role="status">Loading comments…</div>
      )}

      {loadState === 'error' && (
        <div className="mt-8 flex flex-col items-center gap-3 rounded-xl border border-red-100 bg-red-50/50 py-8 text-center text-sm text-red-800" role="alert">
          <p>We couldn't load the comments just now.</p>
          <button
            onClick={fetchComments}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-md border border-red-200 bg-white px-4 py-2 font-medium text-red-800 hover:bg-red-50"
          >
            <RefreshCw className="h-4 w-4" aria-hidden /> Try again
          </button>
        </div>
      )}

      {loadState === 'ready' &&
        (rootComments.length > 0 ? (
          <div className="mt-8">{rootComments.map((comment) => renderCommentItem(comment))}</div>
        ) : (
          <div className="py-8 text-center text-gray-600 text-sm border border-dashed border-gray-200 rounded-xl mt-8">
            Be the first to share your view.
          </div>
        ))}
    </section>
  );
}
