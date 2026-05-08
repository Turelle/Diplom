"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function TeacherRegisterPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{ approved: boolean; message: string } | null>(null);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    specialization: "",
    bio: "",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (form.password.length < 8) {
      setError("Пароль має бути не менше 8 символів");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("/api/teacher/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          firstName: form.firstName,
          lastName: form.lastName,
          email: form.email,
          password: form.password,
          specialization: form.specialization,
          bio: form.bio,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Щось пішло не так");
      }

      setResult({
        approved: data.approved,
        message: data.message,
      });
    } catch (err) {
      if (err instanceof Error) setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (result) {
    return (
      <main className="min-h-screen bg-gray-900 flex items-center justify-center px-4">
        <div className={`bg-gray-800 border rounded-2xl p-8 max-w-md w-full text-center space-y-4 ${
          result.approved
            ? "border-green-500/30"
            : "border-yellow-500/30"
        }`}>
          <p className="text-4xl">{result.approved ? "✅" : "📋"}</p>
          <h2 className="text-xl font-bold text-white">
            {result.approved ? "Акаунт активовано!" : "Заявку подано!"}
          </h2>
          <p className={`text-sm leading-relaxed ${
            result.approved ? "text-green-400" : "text-yellow-400"
          }`}>
            {result.message}
          </p>
          {result.approved ? (
            <Link
              href="/teacher/login"
              className="inline-block mt-2 px-6 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg font-semibold text-white transition-colors text-sm"
            >
              Увійти як викладач
            </Link>
          ) : (
            <p className="text-xs text-gray-500">
              Очікуйте повідомлення від адміністратора
            </p>
          )}
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-900 flex items-center justify-center px-4 py-12">
      <div className="max-w-md w-full space-y-6">
        {/* Логотип */}
        <div className="text-center space-y-2">
          <h1 className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-500">
            EduSteam
          </h1>
          <p className="text-gray-400 text-sm">Реєстрація викладача</p>
        </div>

        <div className="bg-gray-800 border border-gray-700 rounded-2xl p-8 space-y-5">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-gray-400 mb-1.5">Ім&apos;я *</label>
                <input
                  type="text"
                  name="firstName"
                  value={form.firstName}
                  onChange={handleChange}
                  required
                  placeholder="Олег"
                  className="w-full bg-gray-900 border border-gray-700 rounded-lg px-4 py-2.5 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-blue-500 transition-colors"
                />
              </div>
              <div>
                <label className="block text-xs text-gray-400 mb-1.5">Прізвище *</label>
                <input
                  type="text"
                  name="lastName"
                  value={form.lastName}
                  onChange={handleChange}
                  required
                  placeholder="Іванченко"
                  className="w-full bg-gray-900 border border-gray-700 rounded-lg px-4 py-2.5 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-blue-500 transition-colors"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs text-gray-400 mb-1.5">Email *</label>
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                required
                placeholder="teacher@university.ua"
                className="w-full bg-gray-900 border border-gray-700 rounded-lg px-4 py-2.5 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-blue-500 transition-colors"
              />
            </div>

            <div>
              <label className="block text-xs text-gray-400 mb-1.5">Пароль *</label>
              <input
                type="password"
                name="password"
                value={form.password}
                onChange={handleChange}
                required
                placeholder="Мінімум 8 символів"
                className="w-full bg-gray-900 border border-gray-700 rounded-lg px-4 py-2.5 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-blue-500 transition-colors"
              />
            </div>

            <div>
              <label className="block text-xs text-gray-400 mb-1.5">Спеціалізація</label>
              <input
                type="text"
                name="specialization"
                value={form.specialization}
                onChange={handleChange}
                placeholder="Наприклад: Програмування, Математика..."
                className="w-full bg-gray-900 border border-gray-700 rounded-lg px-4 py-2.5 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-blue-500 transition-colors"
              />
            </div>

            <div>
              <label className="block text-xs text-gray-400 mb-1.5">Про себе</label>
              <textarea
                name="bio"
                value={form.bio}
                onChange={handleChange}
                placeholder="Розкажіть про свій досвід та підхід до навчання..."
                rows={3}
                className="w-full bg-gray-900 border border-gray-700 rounded-lg px-4 py-2.5 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-blue-500 transition-colors resize-none"
              />
            </div>

            {error && (
              <div className="bg-red-500/10 border border-red-500/30 rounded-lg px-4 py-3 text-sm text-red-400">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-700 disabled:text-gray-500 rounded-lg font-bold transition-colors"
            >
              {loading ? "Надсилаємо заявку..." : "Подати заявку"}
            </button>
          </form>

          <p className="text-center text-sm text-gray-500">
            Вже є акаунт?{" "}
            <Link href="/teacher/login" className="text-blue-400 hover:underline">
              Увійти
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}
