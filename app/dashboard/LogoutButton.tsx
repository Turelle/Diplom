"use client";

import { useRouter } from "next/navigation";

// Кнопка выхода — клиентский компонент, потому что нужен useRouter
export default function LogoutButton() {
  const router = useRouter();

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
  };

  return (
    <button
      onClick={handleLogout}
      className="px-4 py-2 text-sm bg-gray-800 hover:bg-gray-700 border border-gray-700 rounded-lg transition-colors"
    >
      Вийти
    </button>
  );
}
