import { redirect } from "next/navigation";
import { getSession } from "@/app/lib/session";
import { prisma } from "@/app/lib/prisma";
import Navbar from "@/app/components/Navbar";
import Link from "next/link";

export default async function AchievementsPage() {
  const session = await getSession();
  if (!session) redirect("/login");

  const user = await prisma.user.findUnique({
    where: { id: session.id },
    select: {
      first_name: true,
      last_name: true,
      achievements: { include: { achievement: true } },
    },
  });

  if (!user) redirect("/login");

  // Всі глобальні досягнення (course_id = null)
  const allAchievements = await prisma.achievement.findMany({
    orderBy: { id: "asc" },
  });

  const earnedIds = new Set(user.achievements.map((ua) => ua.achievement_id));
  const earnedCount = earnedIds.size;
  const totalCount = allAchievements.length;
  const percent = totalCount > 0 ? Math.round((earnedCount / totalCount) * 100) : 0;

  // Розділяємо на отримані та ні
  const earned = allAchievements.filter((a) => earnedIds.has(a.id));
  const locked = allAchievements.filter((a) => !earnedIds.has(a.id));

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      <Navbar userName={`${user.first_name} ${user.last_name}`} />

      <div className="max-w-4xl mx-auto px-8 py-10 space-y-8">
        {/* Шапка */}
        <div className="flex items-center gap-3">
          <Link href="/dashboard" className="text-sm text-gray-500 hover:text-gray-300 transition-colors">
            ← Профіль
          </Link>
        </div>

        <div>
          <h1 className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-500">
            Досягнення
          </h1>
          <p className="text-gray-400 mt-1 text-sm">
            Відстежуйте свій прогрес та розблокуйте нагороди
          </p>
        </div>

        {/* Прогрес-картка */}
        <div className="bg-gray-800 border border-gray-700 rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-400">Отримано досягнень</p>
              <p className="text-3xl font-extrabold mt-1">
                <span className="text-blue-400">{earnedCount}</span>
                <span className="text-gray-600 text-xl"> / {totalCount}</span>
              </p>
            </div>
            <div className="w-24 h-24 relative flex items-center justify-center">
              {/* Круговий прогрес */}
              <svg className="w-24 h-24 -rotate-90" viewBox="0 0 100 100">
                <circle
                  cx="50" cy="50" r="42"
                  fill="none" stroke="#1f2937" strokeWidth="10"
                />
                <circle
                  cx="50" cy="50" r="42"
                  fill="none"
                  stroke="url(#grad)"
                  strokeWidth="10"
                  strokeLinecap="round"
                  strokeDasharray={`${2 * Math.PI * 42}`}
                  strokeDashoffset={`${2 * Math.PI * 42 * (1 - percent / 100)}`}
                  className="transition-all duration-700"
                />
                <defs>
                  <linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#3b82f6" />
                    <stop offset="100%" stopColor="#a855f7" />
                  </linearGradient>
                </defs>
              </svg>
              <span className="absolute text-2xl font-extrabold text-white">{percent}%</span>
            </div>
          </div>
          {/* Лінійний прогрес */}
          <div className="w-full bg-gray-700 rounded-full h-2">
            <div
              className="bg-gradient-to-r from-blue-500 to-purple-500 h-2 rounded-full transition-all duration-700"
              style={{ width: `${percent}%` }}
            />
          </div>
        </div>

        {/* Отримані досягнення */}
        {earned.length > 0 && (
          <div className="space-y-3">
            <h2 className="text-lg font-bold text-green-400 flex items-center gap-2">
              <span>✅</span> Отримані ({earned.length})
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {earned.map((a) => {
                const ua = user.achievements.find((x) => x.achievement_id === a.id);
                return (
                  <div
                    key={a.id}
                    className="flex items-center gap-4 bg-gray-800 border border-green-500/20 rounded-xl p-4 hover:border-green-500/40 transition-colors"
                  >
                    <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-green-500/10 to-blue-500/10 border border-green-500/20 flex items-center justify-center text-3xl flex-shrink-0">
                      {a.icon || "🏆"}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-white">{a.name}</p>
                      <p className="text-xs text-gray-400 mt-0.5 leading-relaxed">{a.description}</p>
                      {ua && (
                        <p className="text-xs text-green-400/60 mt-1">
                          Отримано {new Date(ua.earned_at).toLocaleDateString("uk-UA")}
                        </p>
                      )}
                    </div>
                    <div className="text-green-400 text-xl flex-shrink-0">✓</div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Заблоковані досягнення */}
        {locked.length > 0 && (
          <div className="space-y-3">
            <h2 className="text-lg font-bold text-gray-500 flex items-center gap-2">
              <span>🔒</span> Ще не отримані ({locked.length})
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {locked.map((a) => (
                <div
                  key={a.id}
                  className="flex items-center gap-4 bg-gray-800/60 border border-gray-700/50 rounded-xl p-4 opacity-60"
                >
                  <div className="w-14 h-14 rounded-xl bg-gray-700/50 border border-gray-600/30 flex items-center justify-center text-3xl flex-shrink-0 grayscale">
                    {a.description === "???" ? "❓" : (a.icon || "🏆")}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-gray-300">
                      {a.description === "???" ? "???" : a.name}
                    </p>
                    <p className="text-xs text-gray-500 mt-0.5 leading-relaxed">{a.description}</p>
                  </div>
                  <div className="text-gray-600 text-xl flex-shrink-0">🔒</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {totalCount === 0 && (
          <div className="text-center py-16 space-y-3">
            <p className="text-5xl">🏆</p>
            <p className="text-gray-400">Список досягнень порожній.</p>
            <p className="text-gray-600 text-sm">
              Запустіть сід:{" "}
              <code className="bg-gray-800 px-2 py-0.5 rounded text-blue-400 text-xs">
                POST /api/achievements?key=ADMIN_KEY
              </code>
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
