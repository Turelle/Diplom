"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

type Props = {
  initialBio: string;
  initialCountry: string;
  initialAvatarUrl: string | null;
  initialVisibility: string;
};

export default function EditProfileForm({ initialBio, initialCountry, initialAvatarUrl, initialVisibility }: Props) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const [bio, setBio] = useState(initialBio);
  const [country, setCountry] = useState(initialCountry);
  const [visibility, setVisibility] = useState(initialVisibility);
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(initialAvatarUrl);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) { setError("Файл занадто великий (макс. 5 МБ)"); return; }
    setAvatarFile(file);
    setError("");
    const reader = new FileReader();
    reader.onload = (e) => setPreviewUrl(e.target?.result as string);
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess(false);

    try {
      let avatar_url = initialAvatarUrl; // Зберігаємо попередній URL за замовчуванням

      if (avatarFile) {
        const formData = new FormData();
        formData.append("file", avatarFile);
        const uploadRes = await fetch("/api/upload", { method: "POST", body: formData });
        const uploadData = await uploadRes.json();
        if (!uploadRes.ok) throw new Error(uploadData.error || "Помилка завантаження файлу");
        avatar_url = uploadData.url;
      }

      const res = await fetch("/api/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bio: bio || initialBio,        // Якщо поле порожнє — залишаємо старе
          country: country || initialCountry,
          avatar_url,
          visibility,
        }),
      });

      if (!res.ok) throw new Error("Помилка оновлення профілю");
      setSuccess(true);
      router.refresh();
    } catch (err) {
      if (err instanceof Error) setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-xl p-8 bg-gray-800 rounded-2xl border border-gray-700 shadow-xl space-y-6">
      <div className="flex items-center gap-3">
        <Link href="/dashboard" className="text-gray-500 hover:text-white transition-colors text-sm">
          ← Назад до профілю
        </Link>
        <h1 className="text-2xl font-bold">Редагування профілю</h1>
      </div>

      {error && <p className="text-sm text-red-400 bg-red-500/10 p-3 rounded-lg">{error}</p>}
      {success && <p className="text-sm text-green-400 bg-green-500/10 p-3 rounded-lg">✓ Зміни успішно збережено!</p>}

      <form onSubmit={handleSubmit} className="space-y-6">

        {/* Avatar Upload */}
        <div className="flex items-center gap-6">
          <div className="relative w-24 h-24 rounded-2xl overflow-hidden bg-gray-700 border-2 border-gray-600 flex-shrink-0">
            {previewUrl ? (
              <img src={previewUrl} alt="Avatar" className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-3xl text-gray-500">?</div>
            )}
          </div>
          <div className="flex-1">
            <label className="block text-sm text-gray-400 mb-2">Аватар профілю</label>
            <label className="cursor-pointer inline-block px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded-lg text-sm font-semibold transition-colors">
              Вибрати файл
              <input type="file" accept="image/jpeg,image/png,image/webp,image/gif" className="hidden" onChange={handleFileChange} />
            </label>
            <p className="text-xs text-gray-500 mt-2">Рекомендовано 256×256, макс. 5 МБ</p>
          </div>
        </div>

        {/* Country */}
        <div>
          <label className="block text-sm text-gray-400 mb-1">Країна (Код, напр: UA, US, PL)</label>
          <input
            type="text"
            value={country}
            onChange={(e) => setCountry(e.target.value)}
            placeholder="UA"
            maxLength={3}
            className="w-full bg-gray-900 border border-gray-700 rounded-lg px-4 py-3 text-sm focus:border-blue-500 focus:outline-none transition-colors"
          />
        </div>

        {/* Bio */}
        <div>
          <label className="block text-sm text-gray-400 mb-1">Про себе</label>
          <textarea
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            placeholder="Розкажіть трохи про себе..."
            rows={4}
            maxLength={300}
            className="w-full bg-gray-900 border border-gray-700 rounded-lg px-4 py-3 text-sm focus:border-blue-500 focus:outline-none transition-colors resize-none"
          />
        </div>

        {/* Privacy / Visibility */}
        <div>
          <label className="block text-sm text-gray-400 mb-2">Приватність профілю</label>
          <div className="grid grid-cols-3 gap-2">
            {[
              { value: "public", label: "🌍 Публічний", desc: "Всі можуть переглядати" },
              { value: "friends", label: "👥 Для друзів", desc: "Тільки ваші друзі" },
              { value: "private", label: "🔒 Приватний", desc: "Тільки ви" },
            ].map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setVisibility(opt.value)}
                className={`p-3 rounded-lg border text-left transition-all ${
                  visibility === opt.value
                    ? "border-blue-500 bg-blue-500/10"
                    : "border-gray-700 bg-gray-900 hover:border-gray-600"
                }`}
              >
                <p className="text-sm font-semibold">{opt.label}</p>
                <p className="text-xs text-gray-500 mt-0.5">{opt.desc}</p>
              </button>
            ))}
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-700 rounded-lg font-semibold transition-colors"
        >
          {loading ? "Зберігаємо..." : "Зберегти зміни"}
        </button>
      </form>
    </div>
  );
}
