import { redirect } from "next/navigation";
import { getTeacherSession } from "@/app/lib/session";
import { prisma } from "@/app/lib/prisma";
import TeacherNavbar from "@/app/components/TeacherNavbar";

export default async function TeacherGroupsPage() {
  const session = await getTeacherSession();
  if (!session) redirect("/teacher/login");

  const teacher = await prisma.teacher.findUnique({
    where: { id: session.id },
    select: { first_name: true, last_name: true },
  });
  if (!teacher) redirect("/teacher/login");

  // Знаходимо всіх унікальних студентів записаних на курси цього викладача
  const enrollments = await prisma.enrollment.findMany({
    where: {
      course: { teacher_id: session.id },
    },
    include: {
      user: {
        select: {
          id: true,
          first_name: true,
          last_name: true,
          email: true,
          xp: true,
          level: true,
        },
      },
      course: {
        select: { title: true },
      },
    },
    orderBy: { enrolled_at: "desc" },
  });

  // Збираємо унікальних студентів
  const studentsMap = new Map<number, {
    id: number;
    first_name: string;
    last_name: string;
    email: string;
    xp: number;
    level: number;
    courses: string[];
  }>();

  for (const enrollment of enrollments) {
    const u = enrollment.user;
    if (!studentsMap.has(u.id)) {
      studentsMap.set(u.id, { ...u, courses: [] });
    }
    studentsMap.get(u.id)!.courses.push(enrollment.course.title);
  }

  const students = Array.from(studentsMap.values());

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      <TeacherNavbar teacherName={`${teacher.first_name} ${teacher.last_name}`} />

      <div className="max-w-5xl mx-auto px-8 py-10 space-y-6">
        <div>
          <h2 className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-500">
            Групи студентів
          </h2>
          <p className="text-gray-400 text-sm mt-1">
            Всього: {students.length} студентів записані на ваші курси
          </p>
        </div>

        {students.length === 0 ? (
          <div className="bg-gray-800 border border-gray-700 rounded-2xl p-16 text-center">
            <p className="text-5xl mb-4">👥</p>
            <p className="text-gray-500">Поки що жоден студент не записаний на ваші курси</p>
          </div>
        ) : (
          <div className="space-y-3">
            {students.map((student) => {
              const initials = `${student.first_name[0]}${student.last_name[0]}`.toUpperCase();
              return (
                <div
                  key={student.id}
                  className="bg-gray-800 border border-gray-700 rounded-2xl p-5 flex items-center gap-4"
                >
                  {/* Аватар */}
                  <div className="w-11 h-11 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-sm font-bold flex-shrink-0">
                    {initials}
                  </div>

                  <div className="flex-1 min-w-0">
                    <p className="font-semibold">
                      {student.first_name} {student.last_name}
                    </p>
                    <p className="text-xs text-gray-500 mt-0.5">{student.email}</p>
                    <p className="text-xs text-gray-600 mt-1 truncate">
                      📚 {student.courses.join(", ")}
                    </p>
                  </div>

                  <div className="flex items-center gap-4 text-right flex-shrink-0">
                    <div>
                      <p className="text-sm font-bold text-purple-400">LVL {student.level}</p>
                      <p className="text-xs text-gray-500">{student.xp} XP</p>
                    </div>
                    <div className="w-px h-8 bg-gray-700" />
                    <div>
                      <p className="text-xs text-gray-500">Курсів</p>
                      <p className="text-sm font-bold text-blue-400">{student.courses.length}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
