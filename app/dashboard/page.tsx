import { redirect } from "next/navigation";
import { getSession } from "../lib/session";
import { prisma } from "../lib/prisma";
import Navbar from "../components/Navbar";
import Link from "next/link";

export default async function DashboardPage() {
  const session = await getSession();
  if (!session) redirect("/login");

  // Завантажуємо повні дані користувача, включно з новим функціоналом (Групи, Друзі, Профіль)
  const user = await prisma.user.findUnique({
    where: { id: session.id },
    include: {
      profile: true,
      enrollments: { include: { course: true } },
      achievements: { include: { achievement: true } },
      group_memberships: {
        include: {
          group: {
            include: { _count: { select: { members: true } } }
          }
        }
      },
      friendships1: {
        include: { user2: { select: { id: true, first_name: true, last_name: true, level: true, profile: true } } }
      },
      friendships2: {
        include: { user1: { select: { id: true, first_name: true, last_name: true, level: true, profile: true } } }
      }
    },
  });

  if (!user) redirect("/login");

  // Розрахунок прогресу рівня
  const xpForNextLevel = user.level * user.level * 100;
  const xpProgress = Math.min((user.xp / xpForNextLevel) * 100, 100);

  // Формуємо загальний список друзів з двох зв'язків
  const friendsList = [
    ...user.friendships1.map(f => f.user2),
    ...user.friendships2.map(f => f.user1)
  ];

  // Дані профілю
  const avatarUrl = user.profile?.avatar_url || null;
  const bio = user.profile?.bio || "Цей користувач ще не додав опис.";
  const country = user.profile?.country ? `🌍 ${user.profile.country.toUpperCase()}` : "";
  const initials = `${user.first_name[0]}${user.last_name[0]}`.toUpperCase();

  return (
    <div className="min-h-screen bg-[#1b2838] text-[#c7d5e0] font-sans pb-10">
      <Navbar userName={`${user.first_name} ${user.last_name}`} />

      {/* Головний контейнер профілю (Фон) */}
      <div className="relative max-w-[940px] mx-auto mt-8">
        
        {/* Градієнтний бекграунд (імітація фону Steam) */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#1a2b3c] to-[#121a25] rounded-t-lg border-b border-[#2a475e]"></div>

        {/* Шапка профілю (Header) */}
        <div className="relative p-8 flex flex-col md:flex-row gap-6">
          
          {/* Аватар з рамкою */}
          <div className="relative w-[164px] h-[164px] flex-shrink-0 border-[3px] border-[#4c6b8c] rounded bg-[#1f2126] p-1 shadow-lg shadow-black/50">
            {avatarUrl ? (
              <img src={avatarUrl} alt="Avatar" className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-blue-600 to-purple-700 flex items-center justify-center text-4xl text-white font-bold">
                {initials}
              </div>
            )}
          </div>

          {/* Інформація */}
          <div className="flex-1 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-4">
                <h1 className="text-2xl font-normal text-white">{user.first_name} {user.last_name}</h1>
                {country && <span className="text-sm text-[#66c0f4]">{country}</span>}
              </div>
              <p className="text-[#8f98a0] text-sm mt-3 leading-relaxed max-w-xl break-words">
                {bio}
              </p>
            </div>

            <div className="flex justify-end mt-4">
              <Link 
                href="/dashboard/edit"
                className="px-4 py-1.5 bg-[#2a475e] hover:bg-[#66c0f4] text-white text-sm rounded transition-colors"
              >
                Редагувати профіль
              </Link>
            </div>
          </div>

          {/* Блок рівня (Рівень Steam) */}
          <div className="flex flex-col items-end min-w-[120px]">
            <h2 className="text-[#8f98a0] text-xl mb-2 flex items-center gap-2">
              <span className="text-[#66c0f4] font-bold">Рівень</span>
              <div className="w-10 h-10 rounded-full border-2 border-red-500 flex items-center justify-center text-lg font-bold text-white bg-black/30">
                {user.level}
              </div>
            </h2>
            <div className="w-full text-right space-y-1">
              <p className="text-xs text-[#8f98a0]">XP: {user.xp} / {xpForNextLevel}</p>
              <div className="w-full bg-[#101822] h-1.5 rounded-full overflow-hidden">
                <div 
                  className="bg-[#66c0f4] h-full"
                  style={{ width: `${xpProgress}%` }}
                ></div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Основний контент (Дві колонки) */}
      <div className="max-w-[940px] mx-auto mt-4 flex flex-col md:flex-row gap-4">
        
        {/* ЛІВА КОЛОНКА (Основна - Вітрини) */}
        <div className="flex-1 space-y-4">
          
          {/* Досягнення (Вітрина досягнень) */}
          <div className="bg-[#121a25]/80 rounded p-4 border border-[#2a475e]/50">
            <div className="flex items-center justify-between border-b border-[#2a475e] pb-1 mb-3">
              <h3 className="text-white text-sm uppercase tracking-wide">
                Вітрина досягнень
              </h3>
              <Link href="/achievements" className="text-xs text-[#66c0f4] hover:underline">
                Всі досягнення →
              </Link>
            </div>
            {user.achievements.length === 0 ? (
              <p className="text-[#8f98a0] text-sm italic">Немає досягнень.</p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {user.achievements.map((ua) => (
                  <div key={ua.id} className="w-16 h-16 bg-[#1b2838] border border-[#2a475e] flex items-center justify-center rounded hover:border-[#66c0f4] transition-colors group relative">
                    <span className="text-2xl">{ua.achievement.icon || "🏆"}</span>
                    {/* Tooltip */}
                    <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-max max-w-[200px] px-2 py-1 bg-black text-white text-xs rounded opacity-0 group-hover:opacity-100 pointer-events-none z-10 transition-opacity">
                      <p className="font-bold">{ua.achievement.name}</p>
                      <p className="text-[#8f98a0]">{ua.achievement.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Мої курси (Вітрина "Улюблена гра") */}
          <div className="bg-[#121a25]/80 rounded p-4 border border-[#2a475e]/50">
            <h3 className="text-white text-sm uppercase tracking-wide mb-3 border-b border-[#2a475e] pb-1">
              Мої Курси
            </h3>
            {user.enrollments.length === 0 ? (
              <p className="text-[#8f98a0] text-sm italic">Ти ще не записаний на жоден курс.</p>
            ) : (
              <div className="space-y-3">
                {user.enrollments.map((enrollment) => (
                  <div key={enrollment.id} className="bg-[#1b2838] p-3 rounded flex items-center justify-between border border-transparent hover:border-[#2a475e] transition-colors">
                    <div>
                      <Link href={`/courses/${enrollment.course_id}`} className="text-[#66c0f4] hover:text-white font-semibold text-lg transition-colors">
                        {enrollment.course.title}
                      </Link>
                      <p className="text-xs text-[#8f98a0] mt-1">Витрачено часу: {enrollment.total_minutes} хв.</p>
                    </div>
                    <Link href={`/courses/${enrollment.course_id}`} className="px-4 py-1.5 bg-[#4c6b8c] hover:bg-[#66c0f4] text-white text-sm rounded transition-colors">
                      Грати
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>

        {/* ПРАВА КОЛОНКА (Сайдбар) */}
        <div className="w-full md:w-[280px] space-y-4">
          
          {/* Статистика */}
          <div className="bg-[#121a25]/80 rounded p-4 border border-[#2a475e]/50">
            <h3 className="text-[#8f98a0] text-sm mb-2">Статистика</h3>
            <div className="space-y-1 text-sm text-[#c7d5e0]">
              <div className="flex justify-between items-center py-1 hover:text-[#66c0f4] transition-colors">
                <span>Рівень:</span>
                <span className="font-semibold">{user.level}</span>
              </div>
              <Link href="/achievements" className="flex justify-between items-center py-1 hover:text-[#66c0f4] transition-colors group">
                <span>Досягнення:</span>
                <span className="group-hover:underline">{user.achievements.length}</span>
              </Link>
              <Link href="/courses?tab=my" className="flex justify-between items-center py-1 hover:text-[#66c0f4] transition-colors group">
                <span>Курси:</span>
                <span className="group-hover:underline">{user.enrollments.length}</span>
              </Link>
            </div>
          </div>

          {/* Групи */}
          <div className="bg-[#121a25]/80 rounded p-4 border border-[#2a475e]/50">
            <h3 className="text-white text-sm uppercase tracking-wide mb-3 border-b border-[#2a475e] pb-1 flex justify-between">
              <span>Групи</span>
              <span className="text-[#8f98a0]">{user.group_memberships.length}</span>
            </h3>
            {user.group_memberships.length === 0 ? (
              <p className="text-xs text-[#8f98a0]">Немає груп</p>
            ) : (
              <div className="space-y-2">
                {user.group_memberships.map((membership) => (
                  <Link key={membership.group_id} href={`/community/groups/${membership.group_id}`} className="flex items-center gap-2 group">
                    <div className="w-8 h-8 bg-[#1b2838] border border-[#2a475e] rounded flex items-center justify-center text-xs group-hover:border-[#66c0f4]">
                      👥
                    </div>
                    <div>
                      <p className="text-sm text-[#66c0f4] group-hover:text-white line-clamp-1">{membership.group.name}</p>
                      <p className="text-[10px] text-[#8f98a0]">{membership.group._count.members} учасників</p>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Друзі */}
          <div className="bg-[#121a25]/80 rounded p-4 border border-[#2a475e]/50">
            <h3 className="text-white text-sm uppercase tracking-wide mb-3 border-b border-[#2a475e] pb-1 flex justify-between">
              <Link href="/friends" className="hover:text-[#66c0f4] transition-colors">Друзі</Link>
              <span className="text-[#8f98a0]">{friendsList.length}</span>
            </h3>
            {friendsList.length === 0 ? (
              <p className="text-xs text-[#8f98a0]">Немає друзів</p>
            ) : (
              <div className="grid grid-cols-4 gap-2">
                {friendsList.slice(0, 8).map((friend) => (
                  <Link key={friend.id} href={`/profile/${friend.id}`} className="group" title={`${friend.first_name} ${friend.last_name}`}>
                    <div className="w-12 h-12 bg-[#1b2838] border-2 border-[#4c6b8c] rounded overflow-hidden group-hover:border-[#66c0f4] transition-colors">
                      {friend.profile?.avatar_url ? (
                        <img src={friend.profile.avatar_url} alt="Avatar" className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full bg-gradient-to-br from-blue-600 to-purple-700 flex items-center justify-center text-sm text-white font-bold">
                          {friend.first_name[0]}
                        </div>
                      )}
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>

        </div>

      </div>
    </div>
  );
}
