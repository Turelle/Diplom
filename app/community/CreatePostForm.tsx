"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function CreatePostForm({ userName, groupId }: { userName: string; groupId?: number }) {
  const router = useRouter();
  const [content, setContent] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (!selected) return;

    if (selected.size > 5 * 1024 * 1024) {
      setError("Файл занадто великий (макс. 5 МБ)");
      return;
    }

    setFile(selected);
    setError("");

    // Create local preview
    const reader = new FileReader();
    reader.onload = (e) => setPreview(e.target?.result as string);
    reader.readAsDataURL(selected);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      let mediaUrl = null;

      if (file) {
        const formData = new FormData();
        formData.append("file", file);
        const uploadRes = await fetch("/api/upload", {
          method: "POST",
          body: formData,
        });
        
        const uploadData = await uploadRes.json();
        if (!uploadRes.ok) throw new Error(uploadData.error || "Помилка завантаження файлу");
        mediaUrl = uploadData.url;
      }

      const res = await fetch("/api/community/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content, media_url: mediaUrl, group_id: groupId }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Щось пішло не так");
      }

      setContent("");
      setFile(null);
      setPreview(null);
      router.refresh();
    } catch (err) {
      if (err instanceof Error) setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const initials = userName
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase();

  return (
    <form onSubmit={handleSubmit} className="bg-gray-800 rounded-2xl border border-gray-700 p-5 space-y-4">
      <div className="flex items-start gap-3">
        {/* Аватар з ініціалами */}
        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-sm font-bold flex-shrink-0">
          {initials}
        </div>
        <div className="flex-1 space-y-2">
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Поділись думками зі спільнотою..."
            maxLength={500}
            rows={3}
            className="w-full bg-gray-900 border border-gray-700 rounded-xl px-4 py-3 text-sm text-white placeholder-gray-500 resize-none focus:outline-none focus:border-blue-500 transition-colors"
          />
          {preview && (
            <div className="relative inline-block mt-2">
              <img src={preview} alt="Preview" className="max-h-48 rounded-lg border border-gray-700 object-cover" />
              <button
                type="button"
                onClick={() => { setFile(null); setPreview(null); }}
                className="absolute top-1 right-1 bg-gray-900/80 text-white rounded-full w-6 h-6 flex items-center justify-center hover:bg-red-500 transition-colors"
              >
                ✕
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="flex items-center justify-between pl-13">
        <div className="flex items-center gap-3 ml-13">
          <label className="cursor-pointer flex items-center gap-1 text-gray-500 hover:text-blue-400 transition-colors text-sm">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
              <circle cx="8.5" cy="8.5" r="1.5"/>
              <polyline points="21 15 16 10 5 21"/>
            </svg>
            <span className="hidden sm:inline">Фото/GIF</span>
            <input type="file" accept="image/jpeg,image/png,image/gif,image/webp" className="hidden" onChange={handleFileChange} />
          </label>
          <span className="text-xs text-gray-600">{content.length}/500</span>
        </div>
        <div className="flex items-center gap-3">
          {error && <p className="text-xs text-red-400 max-w-xs truncate">{error}</p>}
          <button
            type="submit"
            disabled={loading || content.trim().length === 0}
            className="px-5 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-700 disabled:text-gray-500 rounded-lg text-sm font-semibold transition-colors"
          >
            {loading ? "Публікуємо..." : "Опублікувати"}
          </button>
        </div>
      </div>
    </form>
  );
}
