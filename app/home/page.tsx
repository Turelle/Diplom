import { redirect } from "next/navigation";
import { getSession } from "../lib/session";
import { prisma } from "../lib/prisma";
import Navbar from "../components/Navbar";

export default async function HomePage() {
  const session = await getSession();

  if (!session) {
    redirect("/login");
  }

  // Загружаем имя пользователя для приветствия
  const user = await prisma.user.findUnique({
    where: { id: session.id },
    select: {
      first_name: true,
      last_name: true,
      xp: true,
      level: true,
    },
  });

  if (!user) {
    redirect("/login");
  }

  // Заглушки для новостей платформы
  // Потом здесь будут реальные данные из БД
  const news = [
    {
      id: 1,
      title: "Ласкаво просимо на EduSteam! 🎮",
      date: "05.01.2026",
      text: "Платформа офіційно запущена. Починайте своє навчання вже сьогодні — обирайте курс та отримуйте перші XP!",
      tag: "Анонс",
      tagColor: "text-blue-400 bg-blue-400/10 border-blue-400/30",
    },
    {
      id: 2,
      title: "Нові курси вже доступні 📚",
      date: "15.02.2026",
      text: "Викладачі додали нові квести та завдання. Перевірте каталог курсів — там точно є щось цікаве для вас.",
      tag: "Новини",
      tagColor: "text-purple-400 bg-purple-400/10 border-purple-400/30",
    },
    {
      id: 3,
      title: "Система досягнень оновлена 🏆",
      date: "01.03.2026",
      text: "Тепер за кожен виконаний квест ви отримуєте XP та просуваєтеся по рівнях. Слідкуйте за своїм прогресом у профілі.",
      tag: "Оновлення",
      tagColor: "text-green-400 bg-green-400/10 border-green-400/30",
    },
    {
      id: 4,
      title: "Глобальний турнір стартує незабаром! ⚔️",
      date: "20.04.2026",
      text: "Готуйтеся перевірити свої навички. Найкращі студенти тижня отримають унікальні бейджі та бонусні XP. Деталі з'являться згодом.",
      tag: "Турнір",
      tagColor: "text-red-400 bg-red-400/10 border-red-400/30",
    },
    {
      id: 5,
      title: "Нові функції у профілі 👤",
      date: "08.05.2026",
      text: "Тепер ви можете кастомізувати свій профіль, додавати аватарки, писати 'Про себе' та змагатися з друзями.",
      tag: "Реліз",
      tagColor: "text-yellow-400 bg-yellow-400/10 border-yellow-400/30",
    },
  ];

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      <Navbar userName={`${user.first_name} ${user.last_name}`} />

      <div className="max-w-5xl mx-auto px-8 py-10 space-y-10">

        {/* Привітальний банер */}
        <div className="bg-gray-800 rounded-2xl border border-gray-700 p-6 flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold mb-1">
              Вітаємо назад, {user.first_name}! 👾
            </h2>
            <p className="text-gray-400 text-sm">
              Продовжуй навчання та збирай XP — твій прогрес зберігається.
            </p>
          </div>
          {/* Мини-виджет XP */}
          <div className="text-right hidden sm:block">
            <p className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-500">
              LVL {user.level}
            </p>
            <p className="text-sm text-gray-500 mt-1">{user.xp} XP зароблено</p>
          </div>
        </div>

        {/* Секция новостей */}
        <div className="space-y-4">
          <h3 className="text-xl font-bold flex items-center gap-2">
            📰 Останні новини
          </h3>

          <div className="space-y-3">
            {news.map((item) => (
              <div
                key={item.id}
                className="bg-gray-800 rounded-2xl border border-gray-700 p-5 hover:border-gray-600 transition-colors"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-2 flex-1">
                    {/* Тег и дата */}
                    <div className="flex items-center gap-3">
                      <span className={`text-xs font-semibold px-2 py-0.5 rounded-full border ${item.tagColor}`}>
                        {item.tag}
                      </span>
                      <span className="text-xs text-gray-600">{item.date}</span>
                    </div>
                    <h4 className="font-semibold">{item.title}</h4>
                    <p className="text-sm text-gray-400 leading-relaxed">{item.text}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Быстрые действия */}
        <div className="space-y-4">
          <h3 className="text-xl font-bold">🚀 Швидкий старт</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <a
              href="/courses"
              className="bg-gray-800 rounded-2xl border border-gray-700 p-5 hover:border-blue-500/50 hover:bg-gray-800/80 transition-all group text-center"
            >
              <p className="text-2xl mb-2">📚</p>
              <p className="font-semibold group-hover:text-blue-400 transition-colors">Каталог курсів</p>
              <p className="text-xs text-gray-500 mt-1">Обери свою місію</p>
            </a>
            <a
              href="/dashboard"
              className="bg-gray-800 rounded-2xl border border-gray-700 p-5 hover:border-purple-500/50 hover:bg-gray-800/80 transition-all group text-center"
            >
              <p className="text-2xl mb-2">👤</p>
              <p className="font-semibold group-hover:text-purple-400 transition-colors">Мій профіль</p>
              <p className="text-xs text-gray-500 mt-1">XP, рівень, досягнення</p>
            </a>
            <a
              href="/courses?tab=my"
              className="bg-gray-800 rounded-2xl border border-gray-700 p-5 hover:border-green-500/50 hover:bg-gray-800/80 transition-all group text-center"
            >
              <p className="text-2xl mb-2">⚔️</p>
              <p className="font-semibold group-hover:text-green-400 transition-colors">Мої квести</p>
              <p className="text-xs text-gray-500 mt-1">Продовжити навчання</p>
            </a>
          </div>
        </div>

      </div>
    </div>
  );
}
