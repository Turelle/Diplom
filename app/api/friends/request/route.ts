import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { verifyToken } from "@/app/lib/auth";
import { prisma } from "@/app/lib/prisma";
import { checkAndAwardAchievements } from "@/app/lib/achievements";

// POST — надіслати заявку в друзі
export async function POST(req: Request) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("token")?.value;
    if (!token) return NextResponse.json({ error: "Не авторизований" }, { status: 401 });

    const user = await verifyToken(token);
    if (!user) return NextResponse.json({ error: "Невалідний токен" }, { status: 401 });

    const { receiver_id } = await req.json();

    if (user.id === receiver_id) {
      return NextResponse.json({ error: "Не можна додати себе" }, { status: 400 });
    }

    // Перевіряємо чи вже є заявка або дружба
    const existing = await prisma.friendRequest.findFirst({
      where: {
        OR: [
          { sender_id: user.id, receiver_id },
          { sender_id: receiver_id, receiver_id: user.id },
        ],
      },
    });

    if (existing) {
      if (existing.status === "PENDING")
        return NextResponse.json({ error: "Заявку вже відправлено" }, { status: 400 });
      if (existing.status === "ACCEPTED")
        return NextResponse.json({ error: "Ви вже друзі" }, { status: 400 });
    }

    const request = await prisma.friendRequest.create({
      data: { sender_id: user.id, receiver_id, status: "PENDING" },
    });

    return NextResponse.json({ success: true, requestId: request.id }, { status: 201 });
  } catch (error) {
    console.error("Помилка відправки заявки:", error);
    return NextResponse.json({ error: "Внутрішня помилка сервера" }, { status: 500 });
  }
}

// PUT — прийняти або відхилити заявку
export async function PUT(req: Request) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("token")?.value;
    if (!token) return NextResponse.json({ error: "Не авторизований" }, { status: 401 });

    const user = await verifyToken(token);
    if (!user) return NextResponse.json({ error: "Невалідний токен" }, { status: 401 });

    const { request_id, action } = await req.json();

    const request = await prisma.friendRequest.findUnique({
      where: { id: request_id },
      include: { sender: { select: { id: true, first_name: true, last_name: true } } },
    });

    if (!request || request.receiver_id !== user.id || request.status !== "PENDING") {
      return NextResponse.json({ error: "Заявку не знайдено або вже оброблено" }, { status: 404 });
    }

    if (action === "REJECT") {
      await prisma.friendRequest.update({
        where: { id: request_id },
        data: { status: "REJECTED" },
      });
      return NextResponse.json({ success: true, action: "rejected" });
    }

    if (action === "ACCEPT") {
      await prisma.friendRequest.update({
        where: { id: request_id },
        data: { status: "ACCEPTED" },
      });

      await prisma.friendship.create({
        data: {
          user1_id: Math.min(request.sender_id, request.receiver_id),
          user2_id: Math.max(request.sender_id, request.receiver_id),
        },
      });

      // Нараховуємо ачівки обом учасникам
      const [receiverAchievements, senderAchievements] = await Promise.all([
        checkAndAwardAchievements(user.id, prisma),
        checkAndAwardAchievements(request.sender_id, prisma),
      ]);

      return NextResponse.json({
        success: true,
        action: "accepted",
        sender: { first_name: request.sender.first_name, last_name: request.sender.last_name },
        earned_achievements: receiverAchievements,
      });
    }

    return NextResponse.json({ error: "Невідома дія" }, { status: 400 });
  } catch (error) {
    console.error("Помилка обробки заявки:", error);
    return NextResponse.json({ error: "Внутрішня помилка сервера" }, { status: 500 });
  }
}
