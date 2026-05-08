import { redirect } from "next/navigation";
import { getAnySession } from "@/app/lib/session";
import { prisma } from "@/app/lib/prisma";
import Navbar from "@/app/components/Navbar";
import TeacherNavbar from "@/app/components/TeacherNavbar";
import CreatePostForm from "@/app/community/CreatePostForm";
import JoinGroupButton from "./JoinGroupButton";
import Link from "next/link";

export default async function GroupPage(props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  const session = await getAnySession();
  if (!session) redirect("/login");

  let userName = "Користувач";
  let studentUserId: number | null = null;

  if (session.role === "student") {
    const user = await prisma.user.findUnique({
      where: { id: session.id },
      select: { first_name: true, last_name: true },
    });
    if (!user) redirect("/login");
    userName = `${user.first_name} ${user.last_name}`;
    studentUserId = session.id;
  } else {
    const teacher = await prisma.teacher.findUnique({
      where: { id: session.id },
      select: { first_name: true, last_name: true },
    });
    if (!teacher) redirect("/teacher/login");
    userName = `${teacher.first_name} ${teacher.last_name}`;
  }

  const groupId = parseInt(params.id);
  if (isNaN(groupId)) redirect("/community?tab=groups");

  const group = await prisma.communityGroup.findUnique({
    where: { id: groupId },
    include: {
      creator: { select: { first_name: true, last_name: true } },
      members: studentUserId ? { where: { user_id: studentUserId } } : false,
      _count: { select: { members: true } }
    }
  });

  if (!group) redirect("/community?tab=groups");

  const isMember = Array.isArray(group.members) && group.members.length > 0;

  // Завантажуємо пости цієї групи
  const posts = await prisma.post.findMany({
    where: { group_id: groupId },
    orderBy: { created_at: "desc" },
    include: {
      user: { select: { first_name: true, last_name: true, level: true } }
    }
  });

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      {session.role === "teacher"
        ? <TeacherNavbar userName={userName} />
        : <Navbar userName={userName} />}

      <div className="max-w-3xl mx-auto px-4 py-8 space-y-6">
        <Link href="/community?tab=groups" className="text-sm text-gray-500 hover:text-white transition-colors">
          ← Всі групи
        </Link>

        {/* Шапка групи */}
        <div className="bg-gray-800 border border-gray-700 rounded-2xl p-8 space-y-4 relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-blue-500 to-purple-600"></div>
          
          <div className="flex items-start justify-between">
            <div>
              <h1 className="text-3xl font-extrabold">{group.name}</h1>
              <p className="text-gray-400 mt-2 max-w-xl">{group.description}</p>
            </div>
            {!isMember && <JoinGroupButton groupId={groupId} />}
          </div>
          
          <div className="flex gap-6 text-sm text-gray-500 pt-2 border-t border-gray-700 mt-4">
            <span>👥 {group._count.members} учасників</span>
            <span>Створив(ла): {group.creator.first_name} {group.creator.last_name}</span>
          </div>
        </div>

        {/* Стрічка постів групи */}
        {isMember ? (
          <div className="space-y-6">
            <CreatePostForm userName={userName} groupId={groupId} />
            
            <div className="space-y-4">
              {posts.length === 0 ? (
                <div className="text-center py-12 text-gray-600">
                  <p className="text-4xl mb-3">📭</p>
                  <p>В цій групі ще немає постів.</p>
                </div>
              ) : (
                posts.map((post) => {
                  const initials = `${post.user.first_name[0]}${post.user.last_name[0]}`.toUpperCase();
                  return (
                    <div key={post.id} className="bg-gray-800 rounded-2xl border border-gray-700 p-5 space-y-3">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-sm font-bold flex-shrink-0">
                          {initials}
                        </div>
                        <div>
                          <p className="font-semibold text-sm">
                            {post.user.first_name} {post.user.last_name}
                          </p>
                          <p className="text-xs text-gray-500">
                            LVL {post.user.level} · {new Date(post.created_at).toLocaleDateString("uk-UA")}
                          </p>
                        </div>
                      </div>
                      <p className="text-gray-200 text-sm leading-relaxed whitespace-pre-wrap">
                        {post.content}
                      </p>
                      {post.media_url && (
                        <div className="mt-3 rounded-xl overflow-hidden border border-gray-700">
                          <img src={post.media_url} alt="Group attachment" className="w-full max-h-96 object-cover" />
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>
        ) : (
          <div className="bg-gray-800 border border-gray-700 rounded-2xl p-16 text-center text-gray-500">
            <p className="text-5xl mb-4">🔒</p>
            <p>Приєднайтеся до групи, щоб переглядати пости та спілкуватись.</p>
          </div>
        )}
      </div>
    </div>
  );
}
