"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import TeacherNavbar from "@/app/components/TeacherNavbar";

type Category = { id: number; name: string };
type Difficulty = { id: number; level: string };

export default function CreateCoursePage() {
  const router = useRouter();
  const [teacherName, setTeacherName] = useState("");
  const [categories, setCategories] = useState<Category[]>([]);
  const [difficulties, setDifficulties] = useState<Difficulty[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    title: "",
    description: "",
    categoryId: "",
    difficultyId: "",
    isPublished: false,
  });

  useEffect(() => {
    Promise.all([
      fetch("/api/teacher/profile").then(r => r.json()),
      fetch("/api/courses/meta").then(r => r.json()),
    ]).then(([profile, meta]) => {
      if (profile.name) setTeacherName(profile.name);
      if (meta.categories) setCategories(meta.categories);
      if (meta.difficulties) setDifficulties(meta.difficulties);
    }).catch(() => {});
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/teacher/courses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: form.title,
          description: form.description,
          categoryId: parseInt(form.categoryId),
          difficultyId: parseInt(form.difficultyId),
          isPublished: form.isPublished,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Помилка при створенні курсу");

      router.push(`/teacher/courses/${data.id}`);
    } catch (err) {
      if (err instanceof Error) setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      <TeacherNavbar teacherName={teacherName} />

      <div className="max-w-2xl mx-auto px-8 py-10 space-y-6">
        <div>
          <h2 className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-500">
            Новий курс
          </h2>
          <p className="text-gray-400 mt-1 text-sm">Заповніть інформацію про курс</p>
        </div>

        <form onSubmit={handleSubmit} className="bg-gray-800 border border-gray-700 rounded-2xl p-8 space-y-5">
          <div>
            <label className="block text-xs text-gray-400 mb-1.5">Назва курсу *</label>
            <input
              required
              value={form.title}
              onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
              placeholder="Наприклад: Вступ до Python"
              className="w-full bg-gray-900 border border-gray-700 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-blue-500 transition-colors"
            />
          </div>

          <div>
            <label className="block text-xs text-gray-400 mb-1.5">Опис курсу *</label>
            <textarea
              required
              rows={4}
              value={form.description}
              onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
              placeholder="Детально опишіть чому навчитесь студенти..."
              className="w-full bg-gray-900 border border-gray-700 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-blue-500 transition-colors resize-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-gray-400 mb-1.5">Категорія *</label>
              <select
                required
                value={form.categoryId}
                onChange={e => setForm(f => ({ ...f, categoryId: e.target.value }))}
                className="w-full bg-gray-900 border border-gray-700 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-blue-500 transition-colors"
              >
                <option value="">Оберіть категорію</option>
                {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs text-gray-400 mb-1.5">Рівень складності *</label>
              <select
                required
                value={form.difficultyId}
                onChange={e => setForm(f => ({ ...f, difficultyId: e.target.value }))}
                className="w-full bg-gray-900 border border-gray-700 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-blue-500 transition-colors"
              >
                <option value="">Оберіть рівень</option>
                {difficulties.map(d => <option key={d.id} value={d.id}>{d.level}</option>)}
              </select>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <input
              type="checkbox"
              id="isPublished"
              checked={form.isPublished}
              onChange={e => setForm(f => ({ ...f, isPublished: e.target.checked }))}
              className="w-4 h-4 rounded accent-blue-600"
            />
            <label htmlFor="isPublished" className="text-sm text-gray-300 cursor-pointer">
              Одразу опублікувати курс
            </label>
          </div>

          {error && (
            <div className="bg-red-500/10 border border-red-500/30 rounded-lg px-4 py-3 text-sm text-red-400">
              {error}
            </div>
          )}

          <div className="flex gap-3 pt-2">
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-700 rounded-lg font-semibold text-sm transition-colors"
            >
              {loading ? "Створюємо..." : "Створити курс"}
            </button>
            <button
              type="button"
              onClick={() => router.back()}
              className="px-6 py-2.5 bg-gray-700 hover:bg-gray-600 rounded-lg font-semibold text-sm transition-colors"
            >
              Скасувати
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
