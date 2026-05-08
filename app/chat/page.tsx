import { redirect } from "next/navigation";
import { getAnySession } from "@/app/lib/session";
import { prisma } from "@/app/lib/prisma";
import Navbar from "@/app/components/Navbar";
import TeacherNavbar from "@/app/components/TeacherNavbar";

export default async function ChatPage() {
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
      <div className="max-w-4xl mx-auto px-8 py-20 text-center space-y-4">
        <p className="text-6xl">💬</p>
        <h2 className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-500">
          Чати
        </h2>
        <p className="text-gray-400">Розділ у розробці. Незабаром тут з'являться чати з однокурсниками та викладачами.</p>
      </div>
    </div>
  );
}
