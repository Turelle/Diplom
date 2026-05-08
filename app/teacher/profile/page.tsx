import { redirect } from "next/navigation";
import { getTeacherSession } from "@/app/lib/session";
import { prisma } from "@/app/lib/prisma";
import TeacherNavbar from "@/app/components/TeacherNavbar";

export default async function TeacherProfilePage() {
  const session = await getTeacherSession();
  if (!session) redirect("/teacher/login");

  const teacher = await prisma.teacher.findUnique({
    where: { id: session.id },
    include: { courses: { include: { enrollments: true } } },
  });
  if (!teacher) redirect("/teacher/login");

  const totalStudents = teacher.courses.reduce((sum, c) => sum + c.enrollments.length, 0);

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      <TeacherNavbar teacherName={`${teacher.first_name} ${teacher.last_name}`} />

      <div className="max-w-3xl mx-auto px-8 py-10 space-y-6">
        <h2 className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-500">
          Мій профіль
        </h2>

        <div className="bg-gray-800 border border-gray-700 rounded-2xl p-8 space-y-6">
          {/* Аватар та ім'я */}
          <div className="flex items-center gap-5">
            <div className="w-20 h-20 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-2xl font-extrabold">
              {teacher.first_name[0]}{teacher.last_name[0]}
            </div>
            <div>
              <h3 className="text-2xl font-bold">{teacher.first_name} {teacher.last_name}</h3>
              <p className="text-gray-400 text-sm">{teacher.specialization || "Викладач"}</p>
              <span className="inline-block mt-1 text-xs px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-400 border border-purple-500/30">
                Верифікований викладач ✓
              </span>
            </div>
          </div>

          {/* Статистика */}
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-gray-900 rounded-xl p-4 text-center">
              <p className="text-3xl font-extrabold text-blue-400">{teacher.courses.length}</p>
              <p className="text-xs text-gray-500 mt-1">Курсів</p>
            </div>
            <div className="bg-gray-900 rounded-xl p-4 text-center">
              <p className="text-3xl font-extrabold text-purple-400">{totalStudents}</p>
              <p className="text-xs text-gray-500 mt-1">Студентів</p>
            </div>
          </div>

          {/* Інформація */}
          <div className="space-y-3 text-sm">
            <div className="flex gap-3">
              <span className="text-gray-500 w-24 flex-shrink-0">Email:</span>
              <span className="text-gray-300">{teacher.email}</span>
            </div>
            {teacher.bio && (
              <div className="flex gap-3">
                <span className="text-gray-500 w-24 flex-shrink-0">Про себе:</span>
                <span className="text-gray-300 leading-relaxed">{teacher.bio}</span>
              </div>
            )}
            <div className="flex gap-3">
              <span className="text-gray-500 w-24 flex-shrink-0">На платформі:</span>
              <span className="text-gray-300">
                з {new Date(teacher.created_at).toLocaleDateString("uk-UA")}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
