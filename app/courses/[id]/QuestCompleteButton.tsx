"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type Props = {
  questId: number;
};

export default function QuestCompleteButton({ questId }: Props) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{
    xp_gained: number;
    new_xp: number;
    new_level: number;
    leveled_up: boolean;
  } | null>(null);
  const [error, setError] = useState("");

  const handleComplete = async () => {
    setLoading(true);
    setError("");
    setResult(null);

    try {
      const res = await fetch(`/api/quests/${questId}/complete`, {
        method: "POST",
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Щось пішло не так");
      }

      setResult(data);

      // Показуємо тости для нових досягнень
      if (data.earned_achievements?.length > 0) {
        data.earned_achievements.forEach((a: { id: number; name: string; description: string; icon: string | null }) => {
          window.dispatchEvent(new CustomEvent("achievement-earned", { detail: a }));
        });
      }

      router.refresh();
    } catch (err) {
      if (err instanceof Error) {
        setError(err.message);
      }
    } finally {
      setLoading(false);
    }
  };

  // Показуємо результат після виконання (поки сторінка не оновилась)
  if (result) {
    return (
      <div className="flex items-center gap-3 text-sm">
        {result.leveled_up ? (
          <span className="text-yellow-400 font-bold animate-pulse">
            🎉 РІВЕНЬ ВИЩЕ! Тепер {result.new_level} рівень!
          </span>
        ) : (
          <span className="text-green-400 font-semibold">
            ✓ +{result.xp_gained} XP ({result.new_xp} XP загалом)
          </span>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-1">
      <button
        onClick={handleComplete}
        disabled={loading}
        className="px-4 py-1.5 text-xs font-semibold bg-purple-600 hover:bg-purple-700 disabled:bg-gray-600 rounded-lg transition-colors"
      >
        {loading ? "Виконуємо..." : "Виконати квест"}
      </button>
      {error && <p className="text-xs text-red-400">{error}</p>}
    </div>
  );
}
