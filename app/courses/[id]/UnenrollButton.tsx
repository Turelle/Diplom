"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type Props = {
  courseId: number;
};

export default function UnenrollButton({ courseId }: Props) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [confirm, setConfirm] = useState(false);

  const handleUnenroll = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/courses/${courseId}/enroll`, { method: "DELETE" });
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
      <div className="flex flex-col gap-2 p-3 bg-red-500/10 border border-red-500/30 rounded-xl">
        <p className="text-sm text-red-400 font-semibold">⚠️ Відписатись від курсу?</p>
        <p className="text-xs text-gray-400">Весь прогрес (виконані квести) буде скинуто.</p>
        <div className="flex gap-2">
          <button
            onClick={handleUnenroll}
            disabled={loading}
            className="px-4 py-1.5 bg-red-600 hover:bg-red-700 disabled:bg-gray-600 rounded-lg text-sm font-semibold transition-colors"
          >
            {loading ? "Відписуємось..." : "Відписатись"}
          </button>
          <button
            onClick={() => setConfirm(false)}
            className="px-4 py-1.5 bg-gray-700 hover:bg-gray-600 rounded-lg text-sm font-semibold transition-colors"
          >
            Залишитись
          </button>
        </div>
      </div>
    );
  }

  return (
    <button
      onClick={() => setConfirm(true)}
      className="text-sm text-gray-500 hover:text-red-400 transition-colors"
    >
      Відписатись від курсу
    </button>
  );
}
