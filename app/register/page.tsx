"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

// Типи акаунтів які може обрати користувач
type AccountType = "student" | "teacher";

export default function RegisterPage() {
  const router = useRouter();

  const [accountType, setAccountType] = useState<AccountType>("student");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const formData = new FormData(e.currentTarget);
    const email = formData.get("email") as string;
    const password = formData.get("password") as string;
    const firstName = formData.get("firstName") as string;
    const lastName = formData.get("lastName") as string;

    if (password.length < 8) {
      setError("Пароль повинен містити щонайменше 8 символів");
      setLoading(false);
      return;
    }

    try {
      if (accountType === "teacher") {
        // Перенаправляємо на реєстрацію викладача
        // Передаємо базові дані через URL або просто редіректимо
        router.push("/teacher/register");
        return;
      }

      // Реєстрація студента
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, firstName, lastName }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Щось пішло не так");
      }

      setSuccess(true);
      setTimeout(() => {
        router.push("/login");
      }, 2000);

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
    <main className="flex min-h-screen flex-col items-center justify-center bg-gray-900 text-white p-4">

      {/* Назад на лендінг */}
      <div className="w-full max-w-md mb-4">
        <Link
          href="/"
          className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-300 transition-colors group"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="group-hover:-translate-x-0.5 transition-transform">
            <path d="M19 12H5M12 5l-7 7 7 7"/>
          </svg>
          На головну
        </Link>
      </div>

      <div className="w-full max-w-md p-8 space-y-6 bg-gray-800 rounded-2xl border border-gray-700 shadow-2xl">
        <div className="text-center space-y-1">
          <p className="text-sm text-gray-500 font-medium">EduSteam</p>
          <h2 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-500">
            Створити акаунт
          </h2>
        </div>

        {/* Вибір типу акаунту */}
        <div className="space-y-2">
          <p className="text-sm text-gray-400 font-medium">Хто ти?</p>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setAccountType("student")}
              className={`flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all ${
                accountType === "student"
                  ? "border-blue-500 bg-blue-500/10 text-white"
                  : "border-gray-700 bg-gray-900 text-gray-400 hover:border-gray-600 hover:text-gray-300"
              }`}
            >
              <span className="text-2xl">🎮</span>
              <span className="text-sm font-semibold">Студент</span>
              <span className="text-xs text-center text-gray-500 leading-tight">
                Проходжу курси та виконую квести
              </span>
            </button>

            <button
              type="button"
              onClick={() => setAccountType("teacher")}
              className={`flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all ${
                accountType === "teacher"
                  ? "border-purple-500 bg-purple-500/10 text-white"
                  : "border-gray-700 bg-gray-900 text-gray-400 hover:border-gray-600 hover:text-gray-300"
              }`}
            >
              <span className="text-2xl">🏫</span>
              <span className="text-sm font-semibold">Викладач</span>
              <span className="text-xs text-center text-gray-500 leading-tight">
                Створюю курси та навчаю студентів
              </span>
            </button>
          </div>

          {/* Підказка для викладача */}
          {accountType === "teacher" && (
            <div className="bg-purple-500/10 border border-purple-500/30 rounded-lg px-4 py-3 text-xs text-purple-300 leading-relaxed">
              ⚠️ Акаунт викладача потребує верифікації. Після реєстрації ваша заявка буде розглянута.
            </div>
          )}
        </div>

        {/* Повідомлення про успіх */}
        {success && (
          <div className="bg-green-500/10 border border-green-500 text-green-400 p-3 rounded-lg text-sm text-center">
            ✅ Реєстрація успішна! Перенаправляємо на сторінку входу...
          </div>
        )}

        {/* Повідомлення про помилку */}
        {error && (
          <div className="bg-red-500/10 border border-red-500 text-red-500 p-3 rounded-lg text-sm text-center">
            {error}
          </div>
        )}

        {/* Якщо обраний викладач — показуємо кнопку переходу */}
        {accountType === "teacher" ? (
          <button
            type="button"
            onClick={() => router.push("/teacher/register")}
            className="w-full py-3 px-4 bg-purple-600 hover:bg-purple-700 rounded-lg font-bold shadow-lg transition-all transform hover:scale-[1.02]"
          >
            Перейти до реєстрації викладача →
          </button>
        ) : (
          <form className="space-y-4" onSubmit={handleSubmit}>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-1">Ім&apos;я</label>
                <input
                  name="firstName"
                  type="text"
                  required
                  className="w-full px-4 py-3 bg-gray-900 border border-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none transition-all"
                  placeholder="Іван"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-1">Прізвище</label>
                <input
                  name="lastName"
                  type="text"
                  required
                  className="w-full px-4 py-3 bg-gray-900 border border-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none transition-all"
                  placeholder="Іванов"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-400 mb-1">Email</label>
              <input
                name="email"
                type="email"
                required
                className="w-full px-4 py-3 bg-gray-900 border border-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none transition-all"
                placeholder="example@mail.com"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-400 mb-1">Пароль</label>
              <input
                name="password"
                type="password"
                required
                minLength={8}
                className="w-full px-4 py-3 bg-gray-900 border border-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none transition-all"
                placeholder="Мінімум 8 символів"
              />
            </div>

            <button
              type="submit"
              disabled={loading || success}
              className="w-full py-3 px-4 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 rounded-lg font-bold shadow-lg shadow-blue-900/20 transition-all transform hover:scale-[1.02]"
            >
              {loading ? "Обробка..." : "Зареєструватися"}
            </button>
          </form>
        )}

        <p className="text-center text-sm text-gray-500">
          Вже є профіль?{" "}
          <Link href="/login" className="text-blue-400 hover:underline">
            Увійти
          </Link>
        </p>
      </div>
    </main>
  );
}