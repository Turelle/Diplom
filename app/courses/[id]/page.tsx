import { redirect } from "next/navigation";
import { getAnySession } from "@/app/lib/session";
import { prisma } from "@/app/lib/prisma";
import Navbar from "@/app/components/Navbar";
import TeacherNavbar from "@/app/components/TeacherNavbar";
import EnrollButton from "./EnrollButton";
import UnenrollButton from "./UnenrollButton";
import QuestCompleteButton from "./QuestCompleteButton";
import QuestUndoButton from "./QuestUndoButton";
import CourseTimeTracker from "@/app/components/CourseTimeTracker";
import Link from "next/link";

type Props = {
  params: Promise<{ id: string }>;
};

function getDifficultyStyle(level: string) {
  switch (level) {
    case "Новачок":
      return "text-green-400 bg-green-400/10 border border-green-400/30";
    case "Спеціаліст":
      return "text-blue-400 bg-blue-400/10 border border-blue-400/30";
    case "Майстер":
      return "text-red-400 bg-red-400/10 border border-red-400/30";
    default:
      return "text-gray-400 bg-gray-400/10 border border-gray-400/30";
  }
}

export default async function CoursePage({ params }: Props) {
  const session = await getAnySession();
  if (!session) redirect("/login");

  const { id } = await params;
  const courseId = parseInt(id);

  const course = await prisma.course.findUnique({
    where: { id: courseId },
    include: {
      teacher: true,
      category: true,
      difficulty: true,
      quests: { orderBy: { order: "asc" } },
    },
  });

  if (!course || !course.is_published) redirect("/courses");

  // Дані користувача для навбару + enrollment тільки для студентів
  let userName = "Користувач";
  let enrollment = null;
  let completedQuestIds = new Set<number>();

  if (session.role === "student") {
    const user = await prisma.user.findUnique({
      where: { id: session.id },
      select: { first_name: true, last_name: true },
    });
    if (!user) redirect("/login");
    userName = `${user.first_name} ${user.last_name}`;

    enrollment = await prisma.enrollment.findUnique({
      where: { user_id_course_id: { user_id: session.id, course_id: courseId } },
    });

    const completedQuests = await prisma.userQuest.findMany({
      where: { user_id: session.id, quest_id: { in: course.quests.map((q) => q.id) } },
      select: { quest_id: true },
    });
    completedQuestIds = new Set(completedQuests.map((uq) => uq.quest_id));
  } else {
    const teacher = await prisma.teacher.findUnique({
      where: { id: session.id },
      select: { first_name: true, last_name: true },
    });
    if (!teacher) redirect("/teacher/login");
    userName = `${teacher.first_name} ${teacher.last_name}`;
  }

  const totalXp = course.quests.reduce((sum, q) => sum + q.xp_reward, 0);
  const completedCount = completedQuestIds.size;
  const progressPercent = course.quests.length > 0
    ? Math.round((completedCount / course.quests.length) * 100)
    : 0;

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      {session.role === "teacher"
        ? <TeacherNavbar userName={userName} />
        : <Navbar userName={userName} />}

      <div className="max-w-4xl mx-auto px-8 py-10 space-y-8">

        {/* Хлібні крихти */}
        <div className="flex items-center gap-2 text-sm text-gray-500">
          <Link href="/courses" className="hover:text-gray-300 transition-colors">
            Каталог курсів
          </Link>
          <span>/</span>
          <span className="text-gray-300">{course.title}</span>
        </div>

        {/* Шапка курсу */}
        <div className="bg-gray-800 rounded-2xl border border-gray-700 p-8 space-y-4">
          {/* Бейджи */}
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-sm font-semibold px-3 py-1 rounded-full bg-gray-700 text-gray-300">
              {course.category.name}
            </span>
            <span className={`text-sm font-semibold px-3 py-1 rounded-full ${getDifficultyStyle(course.difficulty.level)}`}>
              {course.difficulty.level}
            </span>
            {enrollment && (
              <span className="text-sm font-semibold px-3 py-1 rounded-full text-green-400 bg-green-400/10 border border-green-400/30">
                ✓ Ти записаний
              </span>
            )}
          </div>

          <h1 className="text-3xl font-extrabold">{course.title}</h1>

          <p className="text-gray-400 leading-relaxed">{course.description}</p>

          {/* Статистика */}
          <div className="flex items-center gap-6 text-sm text-gray-400 flex-wrap">
            <span>👨‍🏫 {course.teacher.first_name} {course.teacher.last_name}</span>
            <span>⚔️ {course.quests.length} квестів</span>
            <span>💎 {totalXp} XP за курс</span>
            {enrollment && (
              <CourseTimeTracker
                courseId={courseId}
                initialMinutes={enrollment.total_minutes}
              />
            )}
          </div>

          {/* Прогрес-бар (тільки для записаних) */}
          {enrollment && course.quests.length > 0 && (
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-gray-400">Прогрес</span>
                <span className="text-blue-400 font-semibold">
                  {completedCount} / {course.quests.length} квестів ({progressPercent}%)
                </span>
              </div>
              <div className="w-full bg-gray-700 rounded-full h-2.5">
                <div
                  className="bg-gradient-to-r from-blue-500 to-purple-500 h-2.5 rounded-full transition-all"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>
          )}

          {/* Кнопка запису / відписки */}
          {!enrollment ? (
            <EnrollButton courseId={courseId} />
          ) : (
            <div className="flex items-center gap-4 flex-wrap">
              <p className="text-sm text-gray-500">
                Записаний з {new Date(enrollment.enrolled_at).toLocaleDateString("uk-UA")}
              </p>
              <UnenrollButton courseId={courseId} />
            </div>
          )}
        </div>

        {/* Список квестів */}
        <div className="space-y-4">
          <h2 className="text-xl font-bold">Квести курсу</h2>

          {course.quests.length === 0 ? (
            <div className="bg-gray-800 rounded-2xl border border-gray-700 p-8 text-center text-gray-500">
              Квести ще не додані
            </div>
          ) : (
            <div className="space-y-3">
              {course.quests.map((quest, index) => {
                const isCompleted = completedQuestIds.has(quest.id);
                const isLocked = !enrollment;

                return (
                  <div
                    key={quest.id}
                    className={`bg-gray-800 rounded-2xl border p-5 flex items-start gap-4 transition-colors ${
                      isCompleted
                        ? "border-green-500/30 bg-green-500/5"
                        : isLocked
                        ? "border-gray-700 opacity-60"
                        : "border-gray-700 hover:border-gray-600"
                    }`}
                  >
                    {/* Номер / статус */}
                    <div className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0 ${
                      isCompleted
                        ? "bg-green-500 text-white"
                        : "bg-gray-700 text-gray-400"
                    }`}>
                      {isCompleted ? "✓" : index + 1}
                    </div>

                    <div className="flex-1 space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <Link
                          href={`/courses/${courseId}/quests/${quest.id}`}
                          className="font-semibold hover:text-blue-400 transition-colors"
                        >
                          {quest.title}
                        </Link>
                        <span className="text-xs font-semibold text-purple-400 bg-purple-400/10 px-2 py-1 rounded-full whitespace-nowrap">
                          +{quest.xp_reward} XP
                        </span>
                      </div>
                      {quest.description && (
                        <p className="text-sm text-gray-400">{quest.description}</p>
                      )}
                      {/* Кнопки дій для записаних */}
                      {enrollment && !isCompleted && (
                        <QuestCompleteButton questId={quest.id} />
                      )}
                      {enrollment && isCompleted && (
                        <QuestUndoButton questId={quest.id} xpReward={quest.xp_reward} />
                      )}
                      {isLocked && (
                        <p className="text-xs text-gray-600 mt-1">🔒 Запишись на курс, щоб виконати квест</p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
