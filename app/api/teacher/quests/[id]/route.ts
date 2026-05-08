import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/app/lib/prisma";
import { getTeacherSession } from "@/app/lib/session";

type Context = { params: Promise<{ id: string }> };

// DELETE /api/teacher/quests/[id] — видалити квест
export async function DELETE(req: NextRequest, props: Context) {
  const params = await props.params;
  const session = await getTeacherSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const questId = parseInt(params.id);
  if (isNaN(questId)) return NextResponse.json({ error: "Invalid ID" }, { status: 400 });

  // Перевіряємо що квест належить курсу цього викладача
  const quest = await prisma.quest.findUnique({
    where: { id: questId },
    include: { course: { select: { teacher_id: true } } },
  });

  if (!quest) return NextResponse.json({ error: "Quest not found" }, { status: 404 });
  if (quest.course.teacher_id !== session.id)
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  try {
    // Видаляємо всі виконання цього квесту студентами
    await prisma.userQuest.deleteMany({ where: { quest_id: questId } });
    // Видаляємо сам квест
    await prisma.quest.delete({ where: { id: questId } });
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
