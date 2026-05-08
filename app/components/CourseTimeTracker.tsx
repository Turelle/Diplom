"use client";

import { useEffect, useRef, useState } from "react";

type Props = {
  courseId: number;
  initialMinutes: number;
};

// Форматуємо хвилини: 1-59 → "5 хв", 60+ → "1.5 год"
function formatTime(totalMinutes: number): string {
  if (totalMinutes < 1) return "< 1 хв";
  if (totalMinutes < 60) return `${totalMinutes} хв`;
  const hours = totalMinutes / 60;
  return `${hours.toFixed(1)} год`;
}

export default function CourseTimeTracker({ courseId, initialMinutes }: Props) {
  const [totalMinutes, setTotalMinutes] = useState(initialMinutes);
  const secondsRef = useRef(0);       // секунди з останнього збереження
  const isActiveRef = useRef(true);   // чи активна вкладка
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  // Зберігаємо накопичені хвилини на сервер
  const saveMinutes = async (mins: number) => {
    if (mins <= 0) return;
    try {
      const res = await fetch(`/api/courses/${courseId}/time`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ minutes: mins }),
      });
      if (res.ok) {
        const data = await res.json();
        setTotalMinutes(data.total_minutes);
      }
    } catch {
      // silent fail — збережемо наступного разу
    }
  };

  useEffect(() => {
    // Таймер тікає кожну секунду
    intervalRef.current = setInterval(() => {
      if (!isActiveRef.current) return;

      secondsRef.current += 1;

      // Кожні 60 секунд — зберігаємо 1 хвилину
      if (secondsRef.current >= 60) {
        secondsRef.current = 0;
        setTotalMinutes(prev => prev + 1); // оптимістичне оновлення
        saveMinutes(1);
      }
    }, 1000);

    // Page Visibility API — пауза при прихованій вкладці
    const handleVisibility = () => {
      if (document.hidden) {
        isActiveRef.current = false;
        // Зберігаємо неповні хвилини при приховуванні
        const pendingMins = Math.floor(secondsRef.current / 60);
        if (pendingMins > 0) {
          secondsRef.current = secondsRef.current % 60;
          saveMinutes(pendingMins);
        }
      } else {
        isActiveRef.current = true;
      }
    };

    // Зберегти при закритті/переході зі сторінки
    const handleBeforeUnload = () => {
      const pendingMins = Math.floor(secondsRef.current / 60);
      if (pendingMins > 0) {
        // sendBeacon для гарантованого відправлення
        navigator.sendBeacon(
          `/api/courses/${courseId}/time`,
          JSON.stringify({ minutes: pendingMins })
        );
      }
    };

    document.addEventListener("visibilitychange", handleVisibility);
    window.addEventListener("beforeunload", handleBeforeUnload);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
      document.removeEventListener("visibilitychange", handleVisibility);
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, [courseId]);

  return (
    <div className="flex items-center gap-1.5 text-sm text-gray-400">
      <svg className="w-3.5 h-3.5 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <circle cx="12" cy="12" r="10" />
        <path strokeLinecap="round" d="M12 6v6l4 2" />
      </svg>
      <span className="font-medium text-blue-400">{formatTime(totalMinutes)}</span>
      <span className="text-gray-600">на курсі</span>
    </div>
  );
}
