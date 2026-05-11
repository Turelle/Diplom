import { redirect, notFound } from "next/navigation";
import { getAnySession } from "@/app/lib/session";
import { prisma } from "@/app/lib/prisma";
import Navbar from "@/app/components/Navbar";
import TeacherNavbar from "@/app/components/TeacherNavbar";
import QuestDetailClient from "./QuestDetailClient";
import QuestCompleteButton from "../../QuestCompleteButton";
import QuestUndoButton from "../../QuestUndoButton";
import Link from "next/link";

type Props = { params: Promise<{ id: string; questId: string }> };

function getDifficultyStyle(level: string) {
  switch (level) {
    case "Новачок": return "text-green-400 bg-green-400/10 border border-green-400/30";
    case "Спеціаліст": return "text-blue-400 bg-blue-400/10 border border-blue-400/30";
    case "Майстер": return "text-red-400 bg-red-400/10 border border-red-400/30";
    default: return "text-gray-400 bg-gray-400/10 border border-gray-400/30";
  }
}

export default async function QuestDetailPage({ params }: Props) {
  const { id, questId } = await params;
  const courseId = parseInt(id);
  const questIdNum = parseInt(questId);

  const session = await getAnySession();
  if (!session) redirect("/login");

  const quest = await prisma.quest.findUnique({
    where: { id: questIdNum },
    include: {
      course: { include: { teacher: true, category: true, difficulty: true } },
    },
  });

  if (!quest || quest.course_id !== courseId) notFound();
  if (!quest.course.is_published) redirect("/courses");

  const [commentCount, attachmentCount] = await Promise.all([
    prisma.questComment.count({ where: { quest_id: questIdNum } }),
    prisma.questAttachment.count({ where: { quest_id: questIdNum } }),
  ]);

  let userName = "Користувач";
  let enrollment = null;
  let isCompleted = false;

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

    if (enrollment) {
      const completed = await prisma.userQuest.findUnique({
        where: { user_id_quest_id: { user_id: session.id, quest_id: questIdNum } },
      });
      isCompleted = !!completed;
    }
  } else {
    const teacher = await prisma.teacher.findUnique({
      where: { id: session.id },
      select: { first_name: true, last_name: true },
    });
    if (!teacher) redirect("/teacher/login");
    userName = `${teacher.first_name} ${teacher.last_name}`;
  }

  const isEnrolled = !!enrollment;

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      {session.role === "teacher"
        ? <TeacherNavbar userName={userName} />
        : <Navbar userName={userName} />}

      <div className="max-w-4xl mx-auto px-8 py-10 space-y-8">
        {/* Хлібні крихти */}
        <div className="flex items-center gap-2 text-sm text-gray-500">
          <Link href="/courses" className="hover:text-gray-300 transition-colors">Каталог</Link>
          <span>/</span>
          <Link href={`/courses/${courseId}`} className="hover:text-gray-300 transition-colors">{quest.course.title}</Link>
          <span>/</span>
          <span className="text-gray-300">{quest.title}</span>
        </div>

        {/* Шапка квесту */}
        <div className="bg-gray-800 rounded-2xl border border-gray-700 p-8 space-y-4">
          <div className="flex items-center gap-2 flex-wrap">
            <span className={`text-xs font-semibold px-2 py-1 rounded-full ${getDifficultyStyle(quest.course.difficulty.level)}`}>
              {quest.course.difficulty.level}
            </span>
            <span className="text-xs font-semibold px-2 py-1 rounded-full bg-purple-400/10 text-purple-400 border border-purple-400/30">
              +{quest.xp_reward} XP
            </span>
            {isCompleted && (
              <span className="text-xs font-semibold px-2 py-1 rounded-full text-green-400 bg-green-400/10 border border-green-400/30">
                ✓ Виконано
              </span>
            )}
          </div>

          <h1 className="text-3xl font-extrabold">{quest.title}</h1>

          {quest.description ? (
            <p className="text-gray-300 leading-relaxed whitespace-pre-wrap">{quest.description}</p>
          ) : (
            <p className="text-gray-500 italic">Опис завдання відсутній.</p>
          )}

          <div className="flex items-center gap-4 text-sm text-gray-400 flex-wrap pt-2 border-t border-gray-700">
            <span>👨‍🏫 {quest.course.teacher.first_name} {quest.course.teacher.last_name}</span>
            <span>💬 {commentCount} коментарів</span>
            <span>📎 {attachmentCount} файлів</span>
          </div>

          {/* Дії для записаних студентів */}
          {session.role === "student" && isEnrolled && (
            <div className="pt-2">
              {!isCompleted
                ? <QuestCompleteButton questId={questIdNum} />
                : <QuestUndoButton questId={questIdNum} xpReward={quest.xp_reward} />
              }
            </div>
          )}
          {session.role === "student" && !isEnrolled && (
            <p className="text-sm text-gray-600">🔒 <Link href={`/courses/${courseId}`} className="text-blue-400 hover:underline">Запишіться на курс</Link> щоб виконати квест</p>
          )}
        </div>

        {/* Матеріали + коментарі (client component) */}
        <QuestDetailClient
          questId={questIdNum}
          isEnrolled={isEnrolled}
          isCompleted={isCompleted}
        />
      </div>
    </div>
  );
}
