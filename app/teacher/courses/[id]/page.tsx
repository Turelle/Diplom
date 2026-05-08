"use client";

import { useState, useEffect, use } from "react";
import { useRouter } from "next/navigation";
import TeacherNavbar from "@/app/components/TeacherNavbar";
import Link from "next/link";

type Quest = {
  id: number;
  title: string;
  description: string | null;
  xp_reward: number;
  order: number;
};

type Course = {
  id: number;
  title: string;
  description: string;
  is_published: boolean;
  category: { name: string };
  difficulty: { level: string };
  quests: Quest[];
};

export default function EditCoursePage(props: { params: Promise<{ id: string }> }) {
  const params = use(props.params);
  const router = useRouter();
  const [course, setCourse] = useState<Course | null>(null);
  const [loading, setLoading] = useState(true);
  const [teacherName, setTeacherName] = useState("");

  const [newQuest, setNewQuest] = useState({ title: "", description: "", xp_reward: 10 });
  const [isAddingQuest, setIsAddingQuest] = useState(false);

  // Стани підтвердження видалення
  const [deletingQuestId, setDeletingQuestId] = useState<number | null>(null);
  const [questDeleting, setQuestDeleting] = useState(false);
  const [showDeleteCourse, setShowDeleteCourse] = useState(false);
  const [courseDeleting, setCourseDeleting] = useState(false);

  useEffect(() => {
    Promise.all([
      fetch("/api/teacher/profile").then(r => r.json()),
      fetch(`/api/teacher/courses/${params.id}`).then(r => r.json())
    ]).then(([profile, courseData]) => {
      if (profile.name) setTeacherName(profile.name);
      if (courseData.id) {
        setCourse(courseData);
      } else {
        router.push("/teacher/courses");
      }
    }).catch(() => router.push("/teacher/courses"))
      .finally(() => setLoading(false));
  }, [params.id, router]);

  const togglePublish = async () => {
    if (!course) return;
    const res = await fetch(`/api/teacher/courses/${course.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isPublished: !course.is_published }),
    });
    if (res.ok) setCourse({ ...course, is_published: !course.is_published });
  };

  const handleAddQuest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!course) return;
    const res = await fetch(`/api/teacher/courses/${course.id}/quests`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newQuest),
    });
    const added = await res.json();
    if (res.ok) {
      setCourse({ ...course, quests: [...course.quests, added] });
      setNewQuest({ title: "", description: "", xp_reward: 10 });
      setIsAddingQuest(false);
    }
  };

  const handleDeleteQuest = async (questId: number) => {
    setQuestDeleting(true);
    try {
      const res = await fetch(`/api/teacher/quests/${questId}`, { method: "DELETE" });
      if (res.ok && course) {
        setCourse({ ...course, quests: course.quests.filter(q => q.id !== questId) });
        setDeletingQuestId(null);
      }
    } finally {
      setQuestDeleting(false);
    }
  };

  const handleDeleteCourse = async () => {
    if (!course) return;
    setCourseDeleting(true);
    try {
      const res = await fetch(`/api/teacher/courses/${course.id}`, { method: "DELETE" });
      if (res.ok) {
        router.push("/teacher/courses");
      }
    } finally {
      setCourseDeleting(false);
    }
  };

  if (loading) return <div className="min-h-screen bg-gray-900 text-white flex items-center justify-center">Завантаження...</div>;
  if (!course) return null;

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      <TeacherNavbar teacherName={teacherName} />

      <div className="max-w-4xl mx-auto px-8 py-10 space-y-8">

        {/* Хлібні крихти */}
        <div className="flex items-center gap-2 text-sm text-gray-500">
          <Link href="/teacher/courses" className="hover:text-gray-300 transition-colors">Мої курси</Link>
          <span>/</span>
          <span className="text-gray-300">Редагування курсу</span>
        </div>

        {/* Шапка курсу */}
        <div className="bg-gray-800 rounded-2xl border border-gray-700 p-8 flex justify-between items-start gap-6">
          <div className="space-y-3 flex-1 min-w-0">
            <h1 className="text-3xl font-extrabold">{course.title}</h1>
            <div className="flex gap-3 flex-wrap">
              <span className="px-3 py-1 bg-gray-700 rounded-full text-xs text-gray-300">{course.category.name}</span>
              <span className="px-3 py-1 bg-gray-700 rounded-full text-xs text-gray-300">{course.difficulty.level}</span>
            </div>
            <p className="text-gray-400 max-w-2xl">{course.description}</p>
          </div>

          <div className="flex flex-col gap-3 flex-shrink-0">
            <button
              onClick={togglePublish}
              className={`px-4 py-2 rounded-lg text-sm font-semibold border ${
                course.is_published
                  ? "bg-green-500/10 border-green-500/30 text-green-400 hover:bg-green-500/20"
                  : "bg-orange-500/10 border-orange-500/30 text-orange-400 hover:bg-orange-500/20"
              }`}
            >
              {course.is_published ? "🟢 Опубліковано" : "🟠 Чорновик"}
            </button>
            <Link
              href={`/courses/${course.id}`}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-center rounded-lg text-sm font-semibold transition-colors"
            >
              Переглянути як студент
            </Link>

            {/* Кнопка видалення курсу */}
            {!showDeleteCourse ? (
              <button
                onClick={() => setShowDeleteCourse(true)}
                className="px-4 py-2 text-sm font-semibold text-red-400 border border-red-500/20 rounded-lg hover:bg-red-500/10 transition-colors"
              >
                🗑 Видалити курс
              </button>
            ) : (
              <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-3 space-y-2">
                <p className="text-xs text-red-400 font-semibold">⚠️ Видалити курс назавжди?</p>
                <p className="text-xs text-gray-500">Всі квести та прогрес студентів буде видалено.</p>
                <div className="flex gap-2">
                  <button
                    onClick={handleDeleteCourse}
                    disabled={courseDeleting}
                    className="flex-1 py-1.5 bg-red-600 hover:bg-red-700 disabled:bg-gray-600 rounded-lg text-xs font-semibold transition-colors"
                  >
                    {courseDeleting ? "Видалення..." : "Так, видалити"}
                  </button>
                  <button
                    onClick={() => setShowDeleteCourse(false)}
                    className="flex-1 py-1.5 bg-gray-700 hover:bg-gray-600 rounded-lg text-xs font-semibold transition-colors"
                  >
                    Скасувати
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Управління Квестами */}
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-bold">Квести ({course.quests.length})</h2>
            <button
              onClick={() => setIsAddingQuest(!isAddingQuest)}
              className="px-4 py-2 bg-gray-800 hover:bg-gray-700 border border-gray-700 rounded-lg text-sm font-semibold transition-colors"
            >
              + Додати квест
            </button>
          </div>

          {isAddingQuest && (
            <form onSubmit={handleAddQuest} className="bg-gray-800 border border-blue-500/30 rounded-2xl p-6 space-y-4">
              <div>
                <label className="block text-xs text-gray-400 mb-1">Назва квесту *</label>
                <input
                  required
                  value={newQuest.title}
                  onChange={e => setNewQuest({ ...newQuest, title: e.target.value })}
                  className="w-full bg-gray-900 border border-gray-700 rounded-lg px-4 py-2 text-sm focus:border-blue-500 outline-none"
                />
              </div>
              <div>
                <label className="block text-xs text-gray-400 mb-1">Опис (необов'язково)</label>
                <textarea
                  rows={2}
                  value={newQuest.description}
                  onChange={e => setNewQuest({ ...newQuest, description: e.target.value })}
                  className="w-full bg-gray-900 border border-gray-700 rounded-lg px-4 py-2 text-sm focus:border-blue-500 outline-none"
                />
              </div>
              <div>
                <label className="block text-xs text-gray-400 mb-1">Нагорода (XP) *</label>
                <input
                  type="number"
                  min="1"
                  required
                  value={newQuest.xp_reward}
                  onChange={e => setNewQuest({ ...newQuest, xp_reward: parseInt(e.target.value) })}
                  className="w-32 bg-gray-900 border border-gray-700 rounded-lg px-4 py-2 text-sm focus:border-blue-500 outline-none"
                />
              </div>
              <div className="flex gap-3 pt-2">
                <button type="submit" className="px-5 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg text-sm font-semibold">
                  Зберегти квест
                </button>
                <button type="button" onClick={() => setIsAddingQuest(false)} className="px-5 py-2 bg-gray-700 hover:bg-gray-600 rounded-lg text-sm font-semibold">
                  Скасувати
                </button>
              </div>
            </form>
          )}

          <div className="grid gap-3">
            {course.quests.map((quest, index) => (
              <div key={quest.id} className="bg-gray-800 border border-gray-700 rounded-xl p-4">
                {deletingQuestId === quest.id ? (
                  /* Режим підтвердження видалення квесту */
                  <div className="flex items-center justify-between gap-4">
                    <p className="text-sm text-red-400">
                      ⚠️ Видалити квест <span className="font-semibold text-white">"{quest.title}"</span>?
                    </p>
                    <div className="flex gap-2 flex-shrink-0">
                      <button
                        onClick={() => handleDeleteQuest(quest.id)}
                        disabled={questDeleting}
                        className="px-3 py-1.5 bg-red-600 hover:bg-red-700 disabled:bg-gray-600 rounded-lg text-xs font-semibold transition-colors"
                      >
                        {questDeleting ? "..." : "Так, видалити"}
                      </button>
                      <button
                        onClick={() => setDeletingQuestId(null)}
                        className="px-3 py-1.5 bg-gray-700 hover:bg-gray-600 rounded-lg text-xs font-semibold transition-colors"
                      >
                        Скасувати
                      </button>
                    </div>
                  </div>
                ) : (
                  /* Звичайний режим */
                  <div className="flex items-center gap-4">
                    <div className="w-8 h-8 rounded-full bg-gray-700 flex items-center justify-center text-sm font-bold text-gray-400 flex-shrink-0">
                      {index + 1}
                    </div>
                    <div className="flex-1">
                      <h4 className="font-semibold">{quest.title}</h4>
                      {quest.description && <p className="text-xs text-gray-400 mt-1">{quest.description}</p>}
                    </div>
                    <div className="px-3 py-1 bg-yellow-500/10 border border-yellow-500/20 rounded-lg text-yellow-400 text-sm font-bold flex-shrink-0">
                      +{quest.xp_reward} XP
                    </div>
                    <button
                      onClick={() => setDeletingQuestId(quest.id)}
                      className="text-gray-600 hover:text-red-400 transition-colors p-1.5 rounded-lg hover:bg-red-400/10 flex-shrink-0"
                      title="Видалити квест"
                    >
                      🗑
                    </button>
                  </div>
                )}
              </div>
            ))}

            {course.quests.length === 0 && !isAddingQuest && (
              <div className="text-center py-10 bg-gray-800/50 rounded-2xl border border-gray-700 border-dashed">
                <p className="text-gray-500">У цьому курсі ще немає квестів. Створіть свій перший квест!</p>
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
