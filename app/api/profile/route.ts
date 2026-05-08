import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { verifyToken } from "@/app/lib/auth";
import { prisma } from "@/app/lib/prisma";

export async function PUT(req: Request) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("token")?.value;
    if (!token) return NextResponse.json({ error: "Не авторизований" }, { status: 401 });

    const user = await verifyToken(token);
    if (!user) return NextResponse.json({ error: "Невалідний токен" }, { status: 401 });

    const { bio, country, avatar_url, visibility } = await req.json();

    // Підтягуємо поточний профіль, щоб не затерти незмінені поля
    const existing = await prisma.profile.findUnique({ where: { user_id: user.id } });

    const updatedProfile = await prisma.profile.upsert({
      where: { user_id: user.id },
      update: {
        bio: bio !== undefined ? bio : existing?.bio,
        country: country !== undefined ? country : existing?.country,
        avatar_url: avatar_url !== undefined ? avatar_url : existing?.avatar_url,
        visibility: visibility || existing?.visibility || "public",
      },
      create: {
        user_id: user.id,
        bio: bio || null,
        country: country || null,
        avatar_url: avatar_url || null,
        visibility: visibility || "public",
      }
    });

    return NextResponse.json(updatedProfile);
  } catch (error) {
    console.error("Помилка оновлення профілю:", error);
    return NextResponse.json({ error: "Внутрішня помилка сервера" }, { status: 500 });
  }
}
