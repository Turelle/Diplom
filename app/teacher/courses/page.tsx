import { redirect } from "next/navigation";
import { getTeacherSession } from "@/app/lib/session";
import { prisma } from "@/app/lib/prisma";
import TeacherNavbar from "@/app/components/TeacherNavbar";
import Link from "next/link";

export default async function TeacherCoursesPage() {
  const session = await getTeacherSession();
  if (!session) redirect("/teacher/login");

  const teacher = await prisma.teacher.findUnique({
    where: { id: session.id },
    include: {
      courses: {
        include: {
          enrollments: true,
          quests: true,
          category: true,
          difficulty: true,
        },
        orderBy: { created_at: "desc" },
      },
    },
  });

  if (!teacher) redirect("/teacher/login");

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      <TeacherNavbar teacherName={`${teacher.first_name} ${teacher.last_name}`} />

      <div className="max-w-5xl mx-auto px-8 py-10 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-500">
              Мої курси
            </h2>
            <p className="text-gray-400 text-sm mt-1">
              Всього: {teacher.courses.length} курсів
            </p>
          </div>
          <Link
            href="/teacher/courses/create"
            className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 rounded-lg font-semibold text-sm transition-colors"
          >
            + Новий курс
          </Link>
        </div>

        {teacher.courses.length === 0 ? (
          <div className="bg-gray-800 border border-gray-700 rounded-2xl p-16 text-center space-y-4">
            <p className="text-5xl">📚</p>
            <p className="text-gray-400">У вас ще немає курсів</p>
            <Link
              href="/teacher/courses/create"
              className="inline-block px-6 py-2.5 bg-blue-600 hover:bg-blue-700 rounded-lg font-semibold text-sm transition-colors"
            >
              Створити перший курс
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {teacher.courses.map((course) => (
              <div
                key={course.id}
                className="bg-gray-800 border border-gray-700 rounded-2xl p-6 flex items-start justify-between gap-4"
              >
                <div className="space-y-2 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="font-bold text-lg">{course.title}</h3>
                    <span className={`text-xs px-2 py-0.5 rounded-full ${course.is_published ? "text-green-400 bg-green-400/10 border border-green-400/30" : "text-gray-500 bg-gray-700"}`}>
                      {course.is_published ? "Опублікований" : "Чернетка"}
                    </span>
                  </div>
                  <p className="text-gray-400 text-sm line-clamp-2">{course.description}</p>
                  <div className="flex items-center gap-4 text-xs text-gray-500">
                    <span>📂 {course.category.name}</span>
                    <span>📊 {course.difficulty.level}</span>
                    <span>👥 {course.enrollments.length} студентів</span>
                    <span>⚔️ {course.quests.length} квестів</span>
                  </div>
                </div>
                <div className="flex gap-2 flex-shrink-0">
                  <Link
                    href={`/teacher/courses/${course.id}`}
                    className="px-4 py-2 text-sm bg-gray-700 hover:bg-gray-600 rounded-lg transition-colors"
                  >
                    Редагувати
                  </Link>
                  <Link
                    href={`/courses/${course.id}`}
                    className="px-4 py-2 text-sm border border-gray-600 hover:border-gray-500 rounded-lg transition-colors text-gray-400"
                    target="_blank"
                  >
                    Переглянути
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
