"use client";

import { useState, useEffect } from "react";
import Link from "next/link";

type CommentUser = { id: number; first_name: string; last_name: string; level: number; profile: { avatar_url: string | null } | null };
type QuestComment = { id: number; content: string; created_at: string; user: CommentUser };
type QuestAttachment = { id: number; file_name: string; file_url: string; created_at: string };

function Avatar({ user, size = "sm" }: { user: CommentUser; size?: "sm" | "md" }) {
  const sz = size === "sm" ? "w-8 h-8 text-xs" : "w-10 h-10 text-sm";
  const initials = `${user.first_name[0]}${user.last_name[0]}`;
  return (
    <a href={`/profile/${user.id}`} className={`${sz} rounded-full overflow-hidden flex-shrink-0 flex items-center justify-center font-bold bg-gradient-to-br from-blue-500 to-purple-600 hover:ring-2 hover:ring-blue-400 transition-all`}>
      {user.profile?.avatar_url ? (
        <img src={user.profile.avatar_url} alt="" className="w-full h-full object-cover" />
      ) : (
        <span className="text-white">{initials}</span>
      )}
    </a>
  );
}

function formatTime(d: string) {
  const diff = Date.now() - new Date(d).getTime();
  const m = Math.floor(diff / 60000), h = Math.floor(m / 60), day = Math.floor(h / 24);
  if (m < 1) return "щойно";
  if (m < 60) return `${m} хв тому`;
  if (h < 24) return `${h} год тому`;
  if (day < 7) return `${day} д тому`;
  return new Date(d).toLocaleDateString("uk-UA");
}

export default function QuestDetailClient({
  questId,
  isEnrolled,
  isCompleted,
}: {
  questId: number;
  isEnrolled: boolean;
  isCompleted: boolean;
}) {
  const [comments, setComments] = useState<QuestComment[]>([]);
  const [attachments, setAttachments] = useState<QuestAttachment[]>([]);
  const [newComment, setNewComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    fetch(`/api/quests/${questId}/comments`).then(r => r.json()).then(setComments);
    fetch(`/api/quests/${questId}/attachments`).then(r => r.json()).then(setAttachments);
  }, [questId]);

  const handleComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    setSubmitting(true);
    try {
      const res = await fetch(`/api/quests/${questId}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: newComment }),
      });
      if (res.ok) {
        const c: QuestComment = await res.json();
        setComments(prev => [...prev, c]);
        setNewComment("");
      }
    } finally { setSubmitting(false); }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch(`/api/quests/${questId}/attachments`, { method: "POST", body: formData });
      if (res.ok) {
        const a: QuestAttachment = await res.json();
        setAttachments(prev => [...prev, a]);
      }
    } finally { setUploading(false); e.target.value = ""; }
  };

  const getFileIcon = (name: string) => {
    const ext = name.split(".").pop()?.toLowerCase();
    if (["jpg", "jpeg", "png", "gif", "webp", "svg"].includes(ext ?? "")) return "🖼️";
    if (["pdf"].includes(ext ?? "")) return "📄";
    if (["mp4", "mov", "avi", "mkv"].includes(ext ?? "")) return "🎥";
    if (["zip", "rar", "7z"].includes(ext ?? "")) return "📦";
    if (["doc", "docx"].includes(ext ?? "")) return "📝";
    if (["xls", "xlsx"].includes(ext ?? "")) return "📊";
    return "📎";
  };

  return (
    <div className="space-y-8">
      {/* Прикріплені файли */}
      <div className="bg-gray-800 rounded-2xl border border-gray-700 p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-lg flex items-center gap-2">📎 Матеріали ({attachments.length})</h3>
          {isEnrolled && (
            <label className="cursor-pointer px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded-xl text-sm font-semibold transition-colors flex items-center gap-2">
              {uploading ? "Завантаження..." : "+ Додати файл"}
              <input type="file" className="hidden" onChange={handleFileUpload} disabled={uploading} />
            </label>
          )}
        </div>
        {attachments.length === 0 ? (
          <p className="text-gray-500 text-sm">Файлів поки немає.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {attachments.map(a => (
              <a
                key={a.id}
                href={a.file_url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 bg-gray-900 rounded-xl p-3 hover:bg-gray-700 transition-colors border border-gray-700 hover:border-gray-500"
              >
                <span className="text-2xl">{getFileIcon(a.file_name)}</span>
                <div className="min-w-0">
                  <p className="text-sm font-medium truncate">{a.file_name}</p>
                  <p className="text-xs text-gray-500">{formatTime(a.created_at)}</p>
                </div>
              </a>
            ))}
          </div>
        )}
      </div>

      {/* Коментарі */}
      <div className="bg-gray-800 rounded-2xl border border-gray-700 p-6 space-y-5">
        <h3 className="font-bold text-lg">💬 Обговорення ({comments.length})</h3>

        <div className="space-y-4">
          {comments.map(c => (
            <div key={c.id} className="flex gap-3">
              <Avatar user={c.user} />
              <div className="flex-1 bg-gray-900 rounded-xl px-4 py-3">
                <div className="flex items-center gap-2 mb-1">
                  <a href={`/profile/${c.user.id}`} className="text-sm font-semibold hover:text-blue-400 transition-colors">
                    {c.user.first_name} {c.user.last_name}
                  </a>
                  <span className="text-xs text-gray-600">LVL {c.user.level} · {formatTime(c.created_at)}</span>
                </div>
                <p className="text-sm text-gray-300 leading-relaxed whitespace-pre-wrap">{c.content}</p>
              </div>
            </div>
          ))}
          {comments.length === 0 && <p className="text-gray-500 text-sm">Поки немає коментарів. Будь першим!</p>}
        </div>

        {isEnrolled && (
          <form onSubmit={handleComment} className="flex gap-3 pt-2 border-t border-gray-700">
            <textarea
              value={newComment}
              onChange={e => setNewComment(e.target.value)}
              placeholder="Напишіть коментар або запитання..."
              rows={2}
              className="flex-1 bg-gray-900 border border-gray-700 rounded-xl px-4 py-3 text-sm focus:border-blue-500 focus:outline-none resize-none transition-colors"
            />
            <button
              type="submit"
              disabled={submitting || !newComment.trim()}
              className="px-5 py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-700 disabled:text-gray-500 rounded-xl font-semibold text-sm transition-colors self-end"
            >
              {submitting ? "..." : "→"}
            </button>
          </form>
        )}
        {!isEnrolled && (
          <p className="text-xs text-gray-600 border-t border-gray-700 pt-3">
            🔒 Запишіться на курс щоб залишати коментарі
          </p>
        )}
      </div>
    </div>
  );
}
