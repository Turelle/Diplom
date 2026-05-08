import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { verifyToken } from "@/app/lib/auth";
import { prisma } from "@/app/lib/prisma";

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const groupId = parseInt(id);
    if (isNaN(groupId)) return NextResponse.json({ error: "Невалідний ID групи" }, { status: 400 });

    const cookieStore = await cookies();
    const token = cookieStore.get("token")?.value;
    if (!token) return NextResponse.json({ error: "Не авторизований" }, { status: 401 });

    const user = await verifyToken(token);
    if (!user) return NextResponse.json({ error: "Невалідний токен" }, { status: 401 });

    // Перевіряємо чи група існує
    const group = await prisma.communityGroup.findUnique({ where: { id: groupId } });
    if (!group) return NextResponse.json({ error: "Групу не знайдено" }, { status: 404 });

    // Перевіряємо чи юзер вже в групі
    const existingMember = await prisma.communityGroupMember.findUnique({
      where: {
        group_id_user_id: { group_id: groupId, user_id: user.id }
      }
    });

    if (existingMember) {
      return NextResponse.json({ message: "Ви вже учасник цієї групи" }, { status: 200 });
    }

    // Додаємо юзера до групи
    await prisma.communityGroupMember.create({
      data: { group_id: groupId, user_id: user.id }
    });

    return NextResponse.json({ message: "Ви успішно приєдналися до групи" }, { status: 200 });
  } catch (error) {
    console.error("Помилка приєднання до групи:", error);
    return NextResponse.json({ error: "Внутрішня помилка сервера" }, { status: 500 });
  }
}
