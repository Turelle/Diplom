import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/app/lib/prisma";
import { getAnySession } from "@/app/lib/session";

type Context = { params: Promise<{ id: string }> };

export async function GET(req: NextRequest, props: Context) {
  const { id } = await props.params;
  const targetId = parseInt(id);
  if (isNaN(targetId)) return NextResponse.json({ error: "Невірний ID" }, { status: 400 });

  const session = await getAnySession();

  const user = await prisma.user.findUnique({
    where: { id: targetId },
    select: {
      id: true,
      first_name: true,
      last_name: true,
      level: true,
      xp: true,
      created_at: true,
      profile: true,
      achievements: {
        include: { achievement: { select: { id: true, name: true, description: true, icon: true } } },
        orderBy: { earned_at: "desc" },
      },
      enrollments: { select: { course: { select: { id: true, title: true } } } },
    },
  });

  if (!user) return NextResponse.json({ error: "Користувача не знайдено" }, { status: 404 });

  const visibility = user.profile?.visibility ?? "public";

  // Перевірка приватності
  if (visibility === "private") {
    // Тільки власник може бачити приватний профіль
    if (!session || session.role !== "student" || session.id !== targetId) {
      return NextResponse.json({ error: "Профіль приватний" }, { status: 403 });
    }
  }

  if (visibility === "friends") {
    if (!session || session.role !== "student") {
      return NextResponse.json({ error: "Тільки для друзів" }, { status: 403 });
    }
    if (session.id !== targetId) {
      const friendship = await prisma.friendship.findFirst({
        where: {
          OR: [
            { user1_id: Math.min(session.id, targetId), user2_id: Math.max(session.id, targetId) },
          ],
        },
      });
      if (!friendship) return NextResponse.json({ error: "Тільки для друзів" }, { status: 403 });
    }
  }

  return NextResponse.json(user);
}
