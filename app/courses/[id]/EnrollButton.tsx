"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type Props = {
  courseId: number;
};

export default function EnrollButton({ courseId }: Props) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleEnroll = async () => {
    setLoading(true);
    setError("");

    try {
      const res = await fetch(`/api/courses/${courseId}/enroll`, {
        method: "POST",
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Щось пішло не так");
      }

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
      } else {
        setError("Сталася невідома помилка");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-2">
      <button
        onClick={handleEnroll}
        disabled={loading}
        className="px-8 py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 rounded-lg font-bold transition-colors shadow-lg shadow-blue-900/20"
      >
        {loading ? "Записуємось..." : "Записатися на курс"}
      </button>
      {error && (
        <p className="text-sm text-red-400">{error}</p>
      )}
    </div>
  );
}
