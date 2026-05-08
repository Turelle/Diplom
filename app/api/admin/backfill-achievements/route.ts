import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/app/lib/prisma";
import { checkAndAwardAchievements } from "@/app/lib/achievements";

// POST /api/admin/backfill-achievements?key=... — нарахувати ачівки всім юзерам
export async function POST(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  if (searchParams.get("key") !== process.env.ADMIN_SECRET_KEY) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const users = await prisma.user.findMany({ select: { id: true, email: true } });

  const results: { email: string; awarded: string[] }[] = [];

  for (const user of users) {
    const earned = await checkAndAwardAchievements(user.id, prisma);
    results.push({
      email: user.email,
      awarded: earned.map((a) => `${a.icon} ${a.name}`),
    });
  }

  const totalAwarded = results.reduce((sum, r) => sum + r.awarded.length, 0);

  return NextResponse.json({
    success: true,
    users_processed: users.length,
    total_awarded: totalAwarded,
    details: results.filter((r) => r.awarded.length > 0),
  });
}
