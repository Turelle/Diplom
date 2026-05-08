"use client";

import { useEffect, useState } from "react";

type Achievement = {
  id: number;
  name: string;
  description: string;
  icon: string | null;
};

type Toast = Achievement & { toastId: number };

const SEEN_KEY = "edusteam_seen_achievement_ids";
let toastCounter = 0;

function getSeenIds(): Set<number> {
  try {
    const raw = localStorage.getItem(SEEN_KEY);
    return raw ? new Set(JSON.parse(raw) as number[]) : new Set();
  } catch {
    return new Set();
  }
}

function markSeen(ids: number[]) {
  try {
    const existing = getSeenIds();
    ids.forEach((id) => existing.add(id));
    localStorage.setItem(SEEN_KEY, JSON.stringify([...existing]));
  } catch {}
}

function addToast(achievement: Achievement, setToasts: React.Dispatch<React.SetStateAction<Toast[]>>) {
  const toastId = ++toastCounter;
  setToasts((prev) => [...prev, { ...achievement, toastId }]);
  setTimeout(() => {
    setToasts((prev) => prev.filter((t) => t.toastId !== toastId));
  }, 6000);
}

export default function AchievementToast() {
  const [toasts, setToasts] = useState<Toast[]>([]);

  // ── 1. Перевіряємо нові ачівки при завантаженні сторінки ──────────────────
  useEffect(() => {
    const checkNewAchievements = async () => {
      try {
        const res = await fetch("/api/user/achievements");
        if (!res.ok) return;
        const achievements: Achievement[] = await res.json();
        if (!achievements.length) return;

        const seen = getSeenIds();
        const unseen = achievements.filter((a) => !seen.has(a.id));

        if (unseen.length === 0) return;

        // Показуємо з невеликою затримкою між тостами
        unseen.forEach((a, index) => {
          setTimeout(() => addToast(a, setToasts), index * 800);
        });

        // Позначаємо всі як побачені
        markSeen(achievements.map((a) => a.id));
      } catch {
        // silent fail
      }
    };

    // Невелика затримка щоб сторінка встигла завантажитись
    const timer = setTimeout(checkNewAchievements, 1500);
    return () => clearTimeout(timer);
  }, []);

  // ── 2. Слухаємо real-time події від кнопок (квест, запис, тощо) ──────────────
  useEffect(() => {
    const achievementHandler = (e: Event) => {
      const achievement = (e as CustomEvent<Achievement>).detail;
      addToast(achievement, setToasts);
      markSeen([achievement.id]);
    };
    window.addEventListener("achievement-earned", achievementHandler);
    return () => window.removeEventListener("achievement-earned", achievementHandler);
  }, []);

  // ── 3. Тост "новий друг" ─────────────────────────────────────────────────────
  useEffect(() => {
    const friendHandler = (e: Event) => {
      const { name } = (e as CustomEvent<{ name: string }>).detail;
      addToast(
        { id: -1, name: `${name} тепер ваш друг!`, description: "Ви можете писати один одному у чаті", icon: "🤝" },
        setToasts
      );
    };
    window.addEventListener("friend-added", friendHandler);
    return () => window.removeEventListener("friend-added", friendHandler);
  }, []);

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-3 pointer-events-none">
      {toasts.map((toast) => (
        <div
          key={toast.toastId}
          className="pointer-events-auto flex items-center gap-0 w-80 rounded-sm overflow-hidden shadow-2xl"
          style={{
            animation: "slideInAchievement 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275)",
            background: "linear-gradient(135deg, #1b2838 0%, #2a475e 100%)",
            border: "1px solid #4c6b8c",
            boxShadow: "0 0 20px rgba(102,192,244,0.15), 0 8px 32px rgba(0,0,0,0.6)",
          }}
        >
          {/* Ліва синя смуга (Steam-стиль) */}
          <div
            style={{
              width: "4px",
              alignSelf: "stretch",
              background: "linear-gradient(180deg, #66c0f4, #1a9fff)",
              flexShrink: 0,
            }}
          />

          {/* Іконка */}
          <div
            className="flex-shrink-0 w-14 h-14 flex items-center justify-center text-3xl ml-3"
            style={{
              background: "rgba(102,192,244,0.08)",
              border: "1px solid rgba(102,192,244,0.15)",
              borderRadius: "6px",
            }}
          >
            {toast.icon || "🏆"}
          </div>

          {/* Текст */}
          <div className="flex-1 min-w-0 py-3 px-3">
            <p
              className="text-xs uppercase tracking-widest mb-0.5"
              style={{ color: "#66c0f4", fontWeight: 600, letterSpacing: "0.1em" }}
            >
              Досягнення отримано!
            </p>
            <p className="text-white font-semibold text-sm leading-tight">
              {toast.name}
            </p>
            {toast.description !== "???" && (
              <p className="text-xs mt-0.5 leading-snug line-clamp-2" style={{ color: "#8f98a0" }}>
                {toast.description}
              </p>
            )}
          </div>

          {/* Кнопка закрити */}
          <button
            onClick={() =>
              setToasts((prev) => prev.filter((t) => t.toastId !== toast.toastId))
            }
            className="self-start mt-2 mr-2 text-gray-600 hover:text-gray-400 transition-colors text-xl leading-none flex-shrink-0"
            aria-label="Закрити"
          >
            ×
          </button>
        </div>
      ))}

      <style jsx global>{`
        @keyframes slideInAchievement {
          from {
            opacity: 0;
            transform: translateX(100%) scale(0.85);
          }
          to {
            opacity: 1;
            transform: translateX(0) scale(1);
          }
        }
      `}</style>
    </div>
  );
}
