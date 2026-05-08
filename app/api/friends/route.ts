import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { verifyToken } from "@/app/lib/auth";
import { prisma } from "@/app/lib/prisma";

// GET — список друзів та вхідних заявок
export async function GET() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("token")?.value;
    if (!token) return NextResponse.json({ error: "Не авторизований" }, { status: 401 });

    const user = await verifyToken(token);
    if (!user) return NextResponse.json({ error: "Невалідний токен" }, { status: 401 });

    const pendingRequests = await prisma.friendRequest.findMany({
      where: { receiver_id: user.id, status: "PENDING" },
      include: { sender: { select: { id: true, first_name: true, last_name: true, level: true } } },
    });

    const friendships = await prisma.friendship.findMany({
      where: { OR: [{ user1_id: user.id }, { user2_id: user.id }] },
      include: {
        user1: { select: { id: true, first_name: true, last_name: true, level: true, xp: true } },
        user2: { select: { id: true, first_name: true, last_name: true, level: true, xp: true } },
      },
    });

    const friends = friendships.map((f) =>
      f.user1_id === user.id ? f.user2 : f.user1
    );

    return NextResponse.json({ pendingRequests, friends });
  } catch (error) {
    console.error("Помилка отримання списку друзів:", error);
    return NextResponse.json({ error: "Внутрішня помилка сервера" }, { status: 500 });
  }
}

// DELETE /api/friends?friend_id=123 — видалити з друзів
export async function DELETE(req: NextRequest) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("token")?.value;
    if (!token) return NextResponse.json({ error: "Не авторизований" }, { status: 401 });

    const user = await verifyToken(token);
    if (!user) return NextResponse.json({ error: "Невалідний токен" }, { status: 401 });

    const { searchParams } = new URL(req.url);
    const friendId = parseInt(searchParams.get("friend_id") || "");
    if (isNaN(friendId)) return NextResponse.json({ error: "Невірний ID" }, { status: 400 });

    const u1 = Math.min(user.id, friendId);
    const u2 = Math.max(user.id, friendId);

    // Видаляємо дружбу
    await prisma.friendship.deleteMany({
      where: { user1_id: u1, user2_id: u2 },
    });

    // Скидаємо статус заявки щоб можна було знову надіслати в майбутньому
    await prisma.friendRequest.updateMany({
      where: {
        OR: [
          { sender_id: user.id, receiver_id: friendId },
          { sender_id: friendId, receiver_id: user.id },
        ],
        status: "ACCEPTED",
      },
      data: { status: "REJECTED" },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Помилка видалення друга:", error);
    return NextResponse.json({ error: "Внутрішня помилка сервера" }, { status: 500 });
  }
}
