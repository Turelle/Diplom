import Link from "next/link";

// Гостевая страница — видна только незалогиненным пользователям
// Залогиненных перекидывает на /dashboard (proxy.ts)
export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-gray-900 text-white p-24">

      {/* Логотип / Заголовок */}
      <h1 className="text-6xl font-extrabold tracking-tight mb-4 text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-500">
        EduSteam
      </h1>

      {/* Подзаголовок */}
      <p className="text-xl text-gray-400 mb-12 text-center max-w-2xl">
        Геймифікована платформа для навчання.
        Прокачуй навички, виконуй квести та отримуй досягнення, як у улюблених іграх.
      </p>

      {/* Кнопки действий */}
      <div className="flex gap-6">
        <Link
          href="/login"
          className="px-8 py-3 rounded-lg bg-blue-600 hover:bg-blue-700 transition-colors font-semibold shadow-[0_0_15px_rgba(37,99,235,0.5)]"
        >
          Увійти до акаунту
        </Link>

        <Link
          href="/register"
          className="px-8 py-3 rounded-lg bg-gray-800 hover:bg-gray-700 border border-gray-700 transition-colors font-semibold"
        >
          Створити профіль
        </Link>
      </div>

      {/* Статистика-заглушка */}
      <div className="mt-20 grid grid-cols-3 gap-8 text-center opacity-70">
        <div>
          <h3 className="text-3xl font-bold text-blue-400">12+</h3>
          <p className="text-sm text-gray-500 uppercase tracking-widest mt-1">Доступних курсів</p>
        </div>
        <div>
          <h3 className="text-3xl font-bold text-purple-400">500XP</h3>
          <p className="text-sm text-gray-500 uppercase tracking-widest mt-1">Бонус за реєстрацію</p>
        </div>
        <div>
          <h3 className="text-3xl font-bold text-green-400">24/7</h3>
          <p className="text-sm text-gray-500 uppercase tracking-widest mt-1">Доступ до квестів</p>
        </div>
      </div>

    </main>
  );
}