import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { verifyToken } from "@/app/lib/auth";
import { prisma } from "@/app/lib/prisma";
import { getSession } from "@/app/lib/session";
import { checkAndAwardAchievements } from "@/app/lib/achievements";

// POST — виконати квест (нараховує XP)
export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("token")?.value;
    if (!token) return NextResponse.json({ error: "Не авторизований" }, { status: 401 });

    const user = await verifyToken(token);
    if (!user) return NextResponse.json({ error: "Невалідний токен" }, { status: 401 });

    const { id } = await params;
    const questId = parseInt(id);

    const quest = await prisma.quest.findUnique({ where: { id: questId }, include: { course: true } });
    if (!quest) return NextResponse.json({ error: "Квест не знайдено" }, { status: 404 });

    const enrollment = await prisma.enrollment.findUnique({
      where: { user_id_course_id: { user_id: user.id, course_id: quest.course_id } },
    });
    if (!enrollment) return NextResponse.json({ error: "Спочатку запишись на курс" }, { status: 403 });

    const alreadyDone = await prisma.userQuest.findUnique({
      where: { user_id_quest_id: { user_id: user.id, quest_id: questId } },
    });
    if (alreadyDone) return NextResponse.json({ error: "Квест вже виконаний" }, { status: 400 });

    const result = await prisma.$transaction(async (tx) => {
      await tx.userQuest.create({ data: { user_id: user.id, quest_id: questId } });

      const currentUser = await tx.user.findUnique({
        where: { id: user.id },
        select: { xp: true, level: true },
      });
      if (!currentUser) throw new Error("Користувача не знайдено");

      const newXp = currentUser.xp + quest.xp_reward;
      let newLevel = currentUser.level;
      while (newXp >= newLevel * newLevel * 100) { newLevel++; }

      const updatedUser = await tx.user.update({
        where: { id: user.id },
        data: { xp: newXp, level: newLevel },
      });

      return {
        xp_gained: quest.xp_reward,
        new_xp: updatedUser.xp,
        new_level: updatedUser.level,
        leveled_up: newLevel > currentUser.level,
      };
    });

    return NextResponse.json({ message: "Квест виконано!", ...result,
      earned_achievements: await checkAndAwardAchievements(user.id, prisma)
    }, { status: 200 });
  } catch (error) {
    console.error("Помилка при виконанні квесту:", error);
    return NextResponse.json({ error: "Внутрішня помилка сервера" }, { status: 500 });
  }
}

// DELETE — скасувати виконання квесту (знімає XP)
export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const questId = parseInt(id);
  if (isNaN(questId)) return NextResponse.json({ error: "Invalid ID" }, { status: 400 });

  try {
    const quest = await prisma.quest.findUnique({ where: { id: questId } });
    if (!quest) return NextResponse.json({ error: "Quest not found" }, { status: 404 });

    const userQuest = await prisma.userQuest.findUnique({
      where: { user_id_quest_id: { user_id: session.id, quest_id: questId } },
    });
    if (!userQuest) return NextResponse.json({ error: "Quest not completed" }, { status: 404 });

    await prisma.$transaction(async (tx) => {
      await tx.userQuest.delete({
        where: { user_id_quest_id: { user_id: session.id, quest_id: questId } },
      });

      const currentUser = await tx.user.findUnique({
        where: { id: session.id },
        select: { xp: true, level: true },
      });
      if (!currentUser) return;

      const newXp = Math.max(0, currentUser.xp - quest.xp_reward);
      let newLevel = currentUser.level;
      while (newLevel > 1 && newXp < (newLevel - 1) * (newLevel - 1) * 100) {
        newLevel--;
      }

      await tx.user.update({
        where: { id: session.id },
        data: { xp: newXp, level: newLevel },
      });
    });

    return NextResponse.json({ success: true, xp_removed: quest.xp_reward });
  } catch (error) {
    console.error("Undo quest error:", error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
