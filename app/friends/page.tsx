import { redirect } from "next/navigation";
import { getAnySession } from "@/app/lib/session";
import { prisma } from "@/app/lib/prisma";
import Navbar from "@/app/components/Navbar";
import TeacherNavbar from "@/app/components/TeacherNavbar";
import FriendsTabs from "./FriendsTabs";

export default async function FriendsPage() {
  const session = await getAnySession();
  if (!session) redirect("/login");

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

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      {session.role === "teacher"
        ? <TeacherNavbar userName={userName} />
        : <Navbar userName={userName} />}

      <div className="max-w-3xl mx-auto px-4 py-8 space-y-6">
        <div>
          <h2 className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-500">
            Мої Друзі
          </h2>
          <p className="text-gray-400 mt-1 text-sm">
            Знаходьте однодумців та слідкуйте за їхніми успіхами
          </p>
        </div>

        {session.role === "student" ? (
          <div className="bg-gray-800 border border-gray-700 rounded-2xl p-6 shadow-xl">
            <FriendsTabs />
          </div>
        ) : (
          <div className="bg-gray-800 border border-gray-700 rounded-2xl p-12 text-center space-y-3">
            <p className="text-4xl">👥</p>
            <p className="text-gray-400">Розділ "Друзі" доступний тільки для студентів</p>
          </div>
        )}
      </div>
    </div>
  );
}
