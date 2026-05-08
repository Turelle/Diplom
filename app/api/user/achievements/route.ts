import { NextResponse } from "next/server";
import { prisma } from "@/app/lib/prisma";
import { getSession } from "@/app/lib/session";

// GET /api/user/achievements — отримані ачівки поточного юзера
export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json([], { status: 200 }); // не авторизований — тихо повертаємо []

  const userAchievements = await prisma.userAchievement.findMany({
    where: { user_id: session.id },
    include: { achievement: true },
    orderBy: { earned_at: "asc" },
  });

  return NextResponse.json(
    userAchievements.map((ua) => ({
      id: ua.achievement.id,
      name: ua.achievement.name,
      description: ua.achievement.description,
      icon: ua.achievement.icon,
      earned_at: ua.earned_at,
    }))
  );
}
