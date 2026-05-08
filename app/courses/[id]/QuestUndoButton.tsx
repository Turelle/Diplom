"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type Props = {
  questId: number;
  xpReward: number;
};

export default function QuestUndoButton({ questId, xpReward }: Props) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [confirm, setConfirm] = useState(false);

  const handleUndo = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/quests/${questId}/complete`, { method: "DELETE" });
      if (res.ok) {
        router.refresh();
      }
    } catch {
      // silent
    } finally {
      setLoading(false);
      setConfirm(false);
    }
  };

  if (confirm) {
    return (
      <div className="flex items-center gap-2 text-xs">
        <span className="text-gray-400">Скасувати виконання? (-{xpReward} XP)</span>
        <button
          onClick={handleUndo}
          disabled={loading}
          className="px-3 py-1 bg-red-600 hover:bg-red-700 disabled:bg-gray-600 rounded text-white font-semibold transition-colors"
        >
          {loading ? "..." : "Так"}
        </button>
        <button
          onClick={() => setConfirm(false)}
          className="px-3 py-1 bg-gray-700 hover:bg-gray-600 rounded text-white font-semibold transition-colors"
        >
          Ні
        </button>
      </div>
    );
  }

  return (
    <button
      onClick={() => setConfirm(true)}
      className="text-xs text-gray-500 hover:text-red-400 transition-colors underline underline-offset-2"
    >
      Скасувати виконання
    </button>
  );
}
