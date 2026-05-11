"use client";

import { useState } from "react";

type CommentData = {
  id: number;
  content: string;
  created_at: string;
  user: { first_name: string; last_name: string; level: number };
};

type PostCardProps = {
  post: {
    id: number;
    content: string;
    media_url: string | null;
    created_at: string;
    is_edited: boolean;
    user: { id: number; first_name: string; last_name: string; level: number; profile?: { avatar_url: string | null } | null };
    _count: { comments: number };
  };
  currentUserId: number;
  isOwner: boolean;
  onDelete: (id: number) => void;
};

function formatTimeAgo(date: string): string {
  const diffMs = Date.now() - new Date(date).getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);
  if (diffMins < 1) return "щойно";
  if (diffMins < 60) return `${diffMins} хв тому`;
  if (diffHours < 24) return `${diffHours} год тому`;
  if (diffDays < 7) return `${diffDays} д тому`;
  return new Date(date).toLocaleDateString("uk-UA");
}

export default function PostCard({ post, currentUserId, isOwner, onDelete }: PostCardProps) {
  const initials = `${post.user.first_name[0]}${post.user.last_name[0]}`.toUpperCase();

  const [showMenu, setShowMenu] = useState(false);
  const [editing, setEditing] = useState(false);
  const [editContent, setEditContent] = useState(post.content);
  const [content, setContent] = useState(post.content);
  const [isEdited, setIsEdited] = useState(post.is_edited);

  const [showComments, setShowComments] = useState(false);
  const [comments, setComments] = useState<CommentData[]>([]);
  const [commentCount, setCommentCount] = useState(post._count.comments);
  const [commentsLoaded, setCommentsLoaded] = useState(false);
  const [newComment, setNewComment] = useState("");
  const [submittingComment, setSubmittingComment] = useState(false);

  const handleToggleComments = async () => {
    if (!showComments && !commentsLoaded) {
      const res = await fetch(`/api/community/posts/${post.id}/comments`);
      if (res.ok) {
        setComments(await res.json());
        setCommentsLoaded(true);
      }
    }
    setShowComments((v) => !v);
  };

  const handleSaveEdit = async () => {
    const res = await fetch(`/api/community/posts/${post.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content: editContent }),
    });
    if (res.ok) {
      setContent(editContent);
      setIsEdited(true);
      setEditing(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm("Видалити пост?")) return;
    const res = await fetch(`/api/community/posts/${post.id}`, { method: "DELETE" });
    if (res.ok) onDelete(post.id);
  };

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    setSubmittingComment(true);
    try {
      const res = await fetch(`/api/community/posts/${post.id}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: newComment }),
      });
      if (res.ok) {
        const added: CommentData = await res.json();
        setComments((prev) => [...prev, added]);
        setCommentCount((c) => c + 1);
        setNewComment("");
      }
    } finally {
      setSubmittingComment(false);
    }
  };

  return (
    <div className="bg-gray-800 rounded-2xl border border-gray-700 p-5 space-y-3">
      {/* Шапка */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <a href={`/profile/${post.user.id}`} className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-sm font-bold flex-shrink-0 hover:ring-2 hover:ring-blue-400 transition-all overflow-hidden">
            {post.user.profile?.avatar_url ? (
              <img src={post.user.profile.avatar_url} alt="" className="w-full h-full object-cover" />
            ) : (
              <span className="text-white">{initials}</span>
            )}
          </a>
          <div>
            <a href={`/profile/${post.user.id}`} className="font-semibold text-sm hover:text-blue-400 transition-colors">
              {post.user.first_name} {post.user.last_name}
            </a>
            <div className="flex items-center gap-2 text-xs text-gray-500">
              <span>LVL {post.user.level}</span>
              <span>·</span>
              <span>{formatTimeAgo(post.created_at)}</span>
              {isEdited && <span className="text-gray-600">(ред.)</span>}
            </div>
          </div>
        </div>

        {/* Меню для власника */}
        {isOwner && (
          <div className="relative">
            <button
              onClick={() => setShowMenu((v) => !v)}
              className="text-gray-600 hover:text-gray-400 px-2 py-1 rounded transition-colors"
            >
              ⋮
            </button>
            {showMenu && (
              <div className="absolute right-0 top-8 bg-gray-900 border border-gray-700 rounded-xl shadow-xl z-10 min-w-32 overflow-hidden">
                <button
                  onClick={() => { setEditing(true); setShowMenu(false); }}
                  className="w-full px-4 py-2.5 text-left text-sm text-gray-300 hover:bg-gray-800 transition-colors flex items-center gap-2"
                >
                  ✏️ Редагувати
                </button>
                <button
                  onClick={() => { handleDelete(); setShowMenu(false); }}
                  className="w-full px-4 py-2.5 text-left text-sm text-red-400 hover:bg-red-400/10 transition-colors flex items-center gap-2"
                >
                  🗑 Видалити
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Вміст поста */}
      {editing ? (
        <div className="space-y-2">
          <textarea
            value={editContent}
            onChange={(e) => setEditContent(e.target.value)}
            rows={3}
            className="w-full bg-gray-900 border border-blue-500/50 rounded-xl px-4 py-3 text-sm text-white focus:outline-none resize-none"
          />
          <div className="flex gap-2">
            <button onClick={handleSaveEdit} className="px-4 py-1.5 bg-blue-600 hover:bg-blue-700 rounded-lg text-xs font-semibold transition-colors">
              Зберегти
            </button>
            <button onClick={() => { setEditing(false); setEditContent(content); }} className="px-4 py-1.5 bg-gray-700 hover:bg-gray-600 rounded-lg text-xs font-semibold transition-colors">
              Скасувати
            </button>
          </div>
        </div>
      ) : (
        <p className="text-gray-200 text-sm leading-relaxed whitespace-pre-wrap">{content}</p>
      )}

      {post.media_url && (
        <div className="rounded-xl overflow-hidden border border-gray-700">
          <img src={post.media_url} alt="Post attachment" className="w-full max-h-96 object-cover" />
        </div>
      )}

      {/* Кнопка коментарів */}
      <div className="pt-1 border-t border-gray-700/50">
        <button
          onClick={handleToggleComments}
          className="text-xs text-gray-500 hover:text-gray-300 transition-colors flex items-center gap-1.5"
        >
          💬 {commentCount > 0 ? `${commentCount} коментар${commentCount === 1 ? "" : "і"}` : "Залишити коментар"}
        </button>
      </div>

      {/* Секція коментарів */}
      {showComments && (
        <div className="space-y-3 pt-1">
          {comments.map((c) => (
            <div key={c.id} className="flex gap-2.5">
              <div className="w-7 h-7 rounded-full bg-gradient-to-br from-gray-600 to-gray-700 flex items-center justify-center text-xs font-bold flex-shrink-0 mt-0.5">
                {c.user.first_name[0]}{c.user.last_name[0]}
              </div>
              <div className="flex-1 bg-gray-900 rounded-xl px-3 py-2">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs font-semibold">{c.user.first_name} {c.user.last_name}</span>
                  <span className="text-xs text-gray-600">{formatTimeAgo(c.created_at)}</span>
                </div>
                <p className="text-xs text-gray-300 leading-relaxed">{c.content}</p>
              </div>
            </div>
          ))}

          <form onSubmit={handleAddComment} className="flex gap-2">
            <input
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              placeholder="Написати коментар..."
              className="flex-1 bg-gray-900 border border-gray-700 rounded-xl px-3 py-2 text-xs focus:border-blue-500 focus:outline-none transition-colors"
            />
            <button
              type="submit"
              disabled={submittingComment || !newComment.trim()}
              className="px-3 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-700 disabled:text-gray-500 rounded-xl text-xs font-semibold transition-colors"
            >
              {submittingComment ? "..." : "→"}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
