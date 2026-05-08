"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function AdminLoginPage() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Невірний пароль");
      }

      // Зберігаємо ключ у сесії (для запитів до API вайтліста)
      sessionStorage.setItem("admin_key", password);

      // Після входу — на сторінку вайтлісту
      router.push("/admin/whitelist");
    } catch (err) {
      if (err instanceof Error) setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-gray-900 flex items-center justify-center px-4">
      <div className="max-w-sm w-full space-y-6">

        <div className="text-center space-y-2">
          <p className="text-sm text-gray-500 font-medium">EduSteam</p>
          <h1 className="text-2xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-500">
            Панель адміністратора
          </h1>
          <p className="text-xs text-gray-600">Тільки для авторизованих адміністраторів</p>
        </div>

        <div className="bg-gray-800 border border-gray-700 rounded-2xl p-7 space-y-5">
          {/* Іконка замку */}
          <div className="flex justify-center">
            <div className="w-14 h-14 rounded-full bg-gray-700 flex items-center justify-center">
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-gray-400">
                <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
                <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
              </svg>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs text-gray-400 mb-1.5">Пароль адміністратора</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                placeholder="••••••••••••"
                autoFocus
                className="w-full bg-gray-900 border border-gray-700 rounded-lg px-4 py-3 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-blue-500 transition-colors"
              />
            </div>

            {error && (
              <div className="bg-red-500/10 border border-red-500/30 rounded-lg px-4 py-3 text-sm text-red-400 text-center">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-700 rounded-lg font-bold transition-colors"
            >
              {loading ? "Перевіряємо..." : "Увійти"}
            </button>
          </form>
        </div>

        <p className="text-center text-xs text-gray-700">
          Пароль задається через змінну середовища <code className="text-gray-600">ADMIN_SECRET_KEY</code>
        </p>
      </div>
    </main>
  );
}
