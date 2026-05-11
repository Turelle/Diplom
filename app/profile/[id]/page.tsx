import { notFound } from "next/navigation";
import { prisma } from "@/app/lib/prisma";
import { getAnySession } from "@/app/lib/session";
import Navbar from "@/app/components/Navbar";
import TeacherNavbar from "@/app/components/TeacherNavbar";
import Link from "next/link";

type Props = { params: Promise<{ id: string }> };

export default async function PublicProfilePage({ params }: Props) {
  const { id } = await params;
  const targetId = parseInt(id);
  if (isNaN(targetId)) notFound();

  const session = await getAnySession();

  // Завантажуємо цільового юзера
  const user = await prisma.user.findUnique({
    where: { id: targetId },
    select: {
      id: true,
      first_name: true,
      last_name: true,
      level: true,
      xp: true,
      created_at: true,
      profile: true,
      achievements: {
        include: { achievement: true },
        orderBy: { earned_at: "desc" },
      },
      enrollments: {
        include: { course: { select: { id: true, title: true } } },
      },
      friendships1: { select: { user2_id: true } },
      friendships2: { select: { user1_id: true } },
    },
  });

  if (!user) notFound();

  const visibility = user.profile?.visibility ?? "public";
  const isOwn = session?.role === "student" && session.id === targetId;

  // Перевірка приватності
  if (!isOwn) {
    if (visibility === "private") notFound();
    if (visibility === "friends" && session?.role === "student") {
      const allFriendIds = [
        ...user.friendships1.map((f) => f.user2_id),
        ...user.friendships2.map((f) => f.user1_id),
      ];
      if (!allFriendIds.includes(session.id)) notFound();
    }
  }

  // Ім'я поточного користувача для навбару
  let navUserName = "Гість";
  if (session?.role === "student") {
    const me = await prisma.user.findUnique({ where: { id: session.id }, select: { first_name: true, last_name: true } });
    if (me) navUserName = `${me.first_name} ${me.last_name}`;
  } else if (session?.role === "teacher") {
    const me = await prisma.teacher.findUnique({ where: { id: session.id }, select: { first_name: true, last_name: true } });
    if (me) navUserName = `${me.first_name} ${me.last_name}`;
  }

  const initials = `${user.first_name[0]}${user.last_name[0]}`.toUpperCase();
  const avatarUrl = user.profile?.avatar_url ?? null;
  const bio = user.profile?.bio ?? "Цей користувач ще не додав опис.";
  const country = user.profile?.country ? `🌍 ${user.profile.country.toUpperCase()}` : "";
  const xpForNextLevel = user.level * user.level * 100;
  const xpProgress = Math.min((user.xp / xpForNextLevel) * 100, 100);

  return (
    <div className="min-h-screen bg-[#1b2838] text-[#c7d5e0] font-sans pb-10">
      {session?.role === "teacher"
        ? <TeacherNavbar userName={navUserName} />
        : <Navbar userName={navUserName} />}

      <div className="relative max-w-[940px] mx-auto mt-8">
        {/* Градієнтний фон */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#1a2b3c] to-[#121a25] rounded-t-lg border-b border-[#2a475e]"></div>

        {/* Шапка профілю */}
        <div className="relative p-8 flex flex-col md:flex-row gap-6">
          {/* Аватар */}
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
              <p className="text-[#8f98a0] text-sm mt-3 leading-relaxed max-w-xl break-words">{bio}</p>
              <p className="text-xs text-[#4c6b8c] mt-2">
                На платформі з {new Date(user.created_at).toLocaleDateString("uk-UA")}
              </p>
            </div>
            {isOwn && (
              <div className="flex justify-end mt-4">
                <Link href="/dashboard/edit" className="px-4 py-1.5 bg-[#2a475e] hover:bg-[#66c0f4] text-white text-sm rounded transition-colors">
                  Редагувати профіль
                </Link>
              </div>
            )}
          </div>

          {/* Рівень */}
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
                <div className="bg-[#66c0f4] h-full" style={{ width: `${xpProgress}%` }}></div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Основний контент */}
      <div className="max-w-[940px] mx-auto mt-4 flex flex-col md:flex-row gap-4">
        {/* Ліва: Досягнення + Курси */}
        <div className="flex-1 space-y-4">
          {/* Досягнення */}
          <div className="bg-[#121a25]/80 rounded p-4 border border-[#2a475e]/50">
            <div className="flex items-center justify-between border-b border-[#2a475e] pb-1 mb-3">
              <h3 className="text-white text-sm uppercase tracking-wide">Вітрина досягнень</h3>
              <span className="text-xs text-[#8f98a0]">{user.achievements.length}</span>
            </div>
            {user.achievements.length === 0 ? (
              <p className="text-[#8f98a0] text-sm italic">Немає досягнень.</p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {user.achievements.map((ua) => (
                  <div key={ua.id} className="w-16 h-16 bg-[#1b2838] border border-[#2a475e] flex items-center justify-center rounded hover:border-[#66c0f4] transition-colors group relative">
                    <span className="text-2xl">{ua.achievement.icon || "🏆"}</span>
                    <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-max max-w-[200px] px-2 py-1 bg-black text-white text-xs rounded opacity-0 group-hover:opacity-100 pointer-events-none z-10 transition-opacity">
                      <p className="font-bold">{ua.achievement.name}</p>
                      <p className="text-[#8f98a0]">{ua.achievement.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Курси */}
          <div className="bg-[#121a25]/80 rounded p-4 border border-[#2a475e]/50">
            <h3 className="text-white text-sm uppercase tracking-wide mb-3 border-b border-[#2a475e] pb-1">Курси</h3>
            {user.enrollments.length === 0 ? (
              <p className="text-[#8f98a0] text-sm italic">Не записаний на жоден курс.</p>
            ) : (
              <div className="space-y-2">
                {user.enrollments.map((e) => (
                  <Link key={e.course.id} href={`/courses/${e.course.id}`} className="block text-[#66c0f4] hover:text-white text-sm transition-colors py-1 border-b border-[#2a475e]/30 last:border-0">
                    {e.course.title}
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Права: Статистика */}
        <div className="w-full md:w-[280px]">
          <div className="bg-[#121a25]/80 rounded p-4 border border-[#2a475e]/50">
            <h3 className="text-[#8f98a0] text-sm mb-2">Статистика</h3>
            <div className="space-y-1 text-sm text-[#c7d5e0]">
              <div className="flex justify-between py-1">
                <span>Рівень:</span><span className="font-semibold">{user.level}</span>
              </div>
              <div className="flex justify-between py-1">
                <span>Досягнення:</span><span>{user.achievements.length}</span>
              </div>
              <div className="flex justify-between py-1">
                <span>Курси:</span><span>{user.enrollments.length}</span>
              </div>
              <div className="flex justify-between py-1">
                <span>XP:</span><span>{user.xp}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
