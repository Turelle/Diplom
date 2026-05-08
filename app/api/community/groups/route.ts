import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { verifyToken } from "@/app/lib/auth";
import { prisma } from "@/app/lib/prisma";

export async function POST(req: Request) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("token")?.value;

    if (!token) return NextResponse.json({ error: "Не авторизований" }, { status: 401 });

    const user = await verifyToken(token);
    if (!user) return NextResponse.json({ error: "Невалідний токен" }, { status: 401 });

    const { name, description } = await req.json();

    if (!name || name.trim().length === 0) {
      return NextResponse.json({ error: "Назва групи не може бути порожньою" }, { status: 400 });
    }

    // Створюємо групу
    const group = await prisma.communityGroup.create({
      data: {
        name: name.trim(),
        description: description?.trim() || null,
        creator_id: user.id,
        // Одразу додаємо творця як учасника
        members: {
          create: { user_id: user.id }
        }
      },
    });

    return NextResponse.json(group, { status: 201 });
  } catch (error) {
    console.error("Помилка створення групи:", error);
    return NextResponse.json({ error: "Внутрішня помилка сервера" }, { status: 500 });
  }
}
