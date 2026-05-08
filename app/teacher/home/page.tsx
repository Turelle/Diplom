import { redirect } from "next/navigation";
import { getTeacherSession } from "@/app/lib/session";
import { prisma } from "@/app/lib/prisma";
import TeacherNavbar from "@/app/components/TeacherNavbar";
import Link from "next/link";

export default async function TeacherHomePage() {
  const session = await getTeacherSession();
  if (!session) redirect("/teacher/login");

  const teacher = await prisma.teacher.findUnique({
    where: { id: session.id },
    include: {
      courses: {
        include: { enrollments: true, quests: true },
        orderBy: { created_at: "desc" },
      },
    },
  });

  if (!teacher) redirect("/teacher/login");

  const totalStudents = teacher.courses.reduce((sum, c) => sum + c.enrollments.length, 0);
  const totalCourses = teacher.courses.length;
  const totalPublished = teacher.courses.filter(c => c.is_published).length;
  const totalQuests = teacher.courses.reduce((sum, c) => sum + c.quests.length, 0);
  const recentCourses = teacher.courses.slice(0, 3);

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      <TeacherNavbar teacherName={`${teacher.first_name} ${teacher.last_name}`} />

      <div className="max-w-5xl mx-auto px-8 py-10 space-y-8">
        {/* Привітання */}
        <div>
          <h2 className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-500">
            Вітаємо, {teacher.first_name}! 👋
          </h2>
          <p className="text-gray-400 mt-1">{teacher.specialization || "Викладач платформи EduSteam"}</p>
        </div>

        {/* Статистика */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Link href="/teacher/courses" className="bg-gray-800 border border-gray-700 hover:border-blue-500/50 rounded-2xl p-6 transition-colors block">
            <p className="text-4xl font-extrabold text-blue-400">{totalCourses}</p>
            <p className="text-gray-400 mt-1 text-sm">Всього курсів</p>
            <p className="text-xs text-gray-600 mt-0.5">{totalPublished} опубліковано</p>
          </Link>
          <div className="bg-gray-800 border border-gray-700 rounded-2xl p-6">
            <p className="text-4xl font-extrabold text-purple-400">{totalStudents}</p>
            <p className="text-gray-400 mt-1 text-sm">Студентів записано</p>
          </div>
          <div className="bg-gray-800 border border-gray-700 rounded-2xl p-6">
            <p className="text-4xl font-extrabold text-green-400">{totalQuests}</p>
            <p className="text-gray-400 mt-1 text-sm">Квестів у курсах</p>
          </div>
        </div>

        {/* Останні курси */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold">Мої останні курси</h3>
            <Link href="/teacher/courses" className="text-sm text-blue-400 hover:underline">
              Переглянути всі →
            </Link>
          </div>

          {recentCourses.length === 0 ? (
            <div className="bg-gray-800 border border-gray-700 rounded-2xl p-8 text-center">
              <p className="text-gray-500 mb-4">У вас ще немає курсів</p>
              <Link
                href="/teacher/courses/create"
                className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 rounded-lg font-semibold text-sm transition-colors inline-block"
              >
                Створити перший курс
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {recentCourses.map((course) => (
                <div
                  key={course.id}
                  className="bg-gray-800 border border-gray-700 rounded-2xl p-5 flex items-center justify-between"
                >
                  <div>
                    <p className="font-semibold">{course.title}</p>
                    <p className="text-sm text-gray-500 mt-0.5">
                      👥 {course.enrollments.length} студентів · ⚔️ {course.quests.length} квестів
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={`text-xs px-2 py-1 rounded-full ${course.is_published ? "text-green-400 bg-green-400/10 border border-green-400/30" : "text-gray-500 bg-gray-700 border border-gray-600"}`}>
                      {course.is_published ? "Опублікований" : "Чернетка"}
                    </span>
                    <Link
                      href={`/teacher/courses/${course.id}`}
                      className="text-sm text-blue-400 hover:underline"
                    >
                      Редагувати
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
