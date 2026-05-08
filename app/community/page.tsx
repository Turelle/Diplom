import { redirect } from "next/navigation";
import { getAnySession } from "@/app/lib/session";
import { prisma } from "@/app/lib/prisma";
import Navbar from "@/app/components/Navbar";
import TeacherNavbar from "@/app/components/TeacherNavbar";
import CreatePostForm from "./CreatePostForm";
import Link from "next/link";

export default async function CommunityPage(props: { searchParams: Promise<{ tab?: string }> }) {
  const searchParams = await props.searchParams;
  const session = await getAnySession();
  if (!session) redirect("/login");

  // Отримуємо ім'я залежно від ролі
  let userName = "Користувач";
  if (session.role === "student") {
    const user = await prisma.user.findUnique({
      where: { id: session.id },
      select: { first_name: true, last_name: true },
    });
    if (!user) redirect("/login");
    userName = `${user.first_name} ${user.last_name}`;
  } else {
    const teacher = await prisma.teacher.findUnique({
      where: { id: session.id },
      select: { first_name: true, last_name: true },
    });
    if (!teacher) redirect("/teacher/login");
    userName = `${teacher.first_name} ${teacher.last_name}`;
  }

  const tab = searchParams.tab === "groups" ? "groups" : "feed";

  // Fetch posts (only global ones: group_id is null)
  const posts = await prisma.post.findMany({
    where: { group_id: null },
    orderBy: { created_at: "desc" },
    take: 50,
    include: {
      user: {
        select: { first_name: true, last_name: true, level: true },
      },
    },
  });

  // Fetch groups
  const groups = await prisma.communityGroup.findMany({
    include: {
      _count: { select: { members: true, posts: true } },
    },
    orderBy: { created_at: "desc" },
  });

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      {session.role === "teacher"
        ? <TeacherNavbar userName={userName} />
        : <Navbar userName={userName} />}

      <div className="max-w-2xl mx-auto px-4 py-10 space-y-6">

        <div>
          <h2 className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-500">
            Спільнота
          </h2>
          <p className="text-gray-400 mt-1 text-sm">
            Діліться думками, питаннями та досягненнями
          </p>
        </div>

        {/* Таби */}
        <div className="flex items-center gap-4 border-b border-gray-700 pb-2">
          <Link
            href="/community?tab=feed"
            className={`pb-2 px-1 border-b-2 font-medium transition-colors ${
              tab === "feed" ? "border-blue-500 text-blue-400" : "border-transparent text-gray-500 hover:text-gray-300"
            }`}
          >
            Стрічка
          </Link>
          <Link
            href="/community?tab=groups"
            className={`pb-2 px-1 border-b-2 font-medium transition-colors ${
              tab === "groups" ? "border-blue-500 text-blue-400" : "border-transparent text-gray-500 hover:text-gray-300"
            }`}
          >
            Групи
          </Link>
        </div>

        {tab === "feed" ? (
          <>
            {/* Форма створення поста тільки для студентів */}
            {session.role === "student" && <CreatePostForm userName={userName} />}

            <div className="space-y-4">
              {posts.length === 0 ? (
                <div className="text-center py-16 text-gray-600">
                  <p className="text-4xl mb-3">💬</p>
                  <p>Поки що немає постів. Будь першим!</p>
                </div>
              ) : (
                posts.map((post) => {
                  const initials = `${post.user.first_name[0]}${post.user.last_name[0]}`.toUpperCase();
                  const timeAgo = formatTimeAgo(post.created_at);

                  return (
                    <div
                      key={post.id}
                      className="bg-gray-800 rounded-2xl border border-gray-700 p-5 space-y-3"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-sm font-bold flex-shrink-0">
                          {initials}
                        </div>
                        <div>
                          <p className="font-semibold text-sm">
                            {post.user.first_name} {post.user.last_name}
                          </p>
                          <div className="flex items-center gap-2 text-xs text-gray-500">
                            <span>LVL {post.user.level}</span>
                            <span>·</span>
                            <span>{timeAgo}</span>
                          </div>
                        </div>
                      </div>

                      <p className="text-gray-200 text-sm leading-relaxed whitespace-pre-wrap">
                        {post.content}
                      </p>

                      {post.media_url && (
                        <div className="mt-3 rounded-xl overflow-hidden border border-gray-700">
                          <img src={post.media_url} alt="Post attachment" className="w-full max-h-96 object-cover" />
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </>
        ) : (
          <div className="space-y-4">
            <div className="flex justify-end">
              <Link href="/community/groups/create" className="px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg text-sm font-semibold transition-colors">
                + Створити групу
              </Link>
            </div>

            {groups.length === 0 ? (
              <div className="text-center py-16 text-gray-600">
                <p className="text-4xl mb-3">👥</p>
                <p>Немає активних груп. Створи першу!</p>
              </div>
            ) : (
              groups.map((group) => (
                <div key={group.id} className="bg-gray-800 border border-gray-700 rounded-2xl p-5 flex items-center justify-between hover:bg-gray-750 transition-colors">
                  <div>
                    <h3 className="font-bold text-lg text-white">{group.name}</h3>
                    {group.description && <p className="text-sm text-gray-400 mt-1 line-clamp-1">{group.description}</p>}
                    <div className="flex gap-4 mt-3 text-xs text-gray-500">
                      <span>👥 {group._count.members} учасників</span>
                      <span>📝 {group._count.posts} постів</span>
                    </div>
                  </div>
                  <Link href={`/community/groups/${group.id}`} className="px-5 py-2 bg-gray-700 hover:bg-gray-600 rounded-lg text-sm transition-colors">
                    Увійти
                  </Link>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function formatTimeAgo(date: Date): string {
  const now = new Date();
  const diffMs = now.getTime() - new Date(date).getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffMins < 1) return "щойно";
  if (diffMins < 60) return `${diffMins} хв тому`;
  if (diffHours < 24) return `${diffHours} год тому`;
  if (diffDays < 7) return `${diffDays} д тому`;

  return new Date(date).toLocaleDateString("uk-UA");
}
