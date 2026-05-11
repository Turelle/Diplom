import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/app/lib/prisma";
import { getSession } from "@/app/lib/session";

type Context = { params: Promise<{ userId: string }> };

// GET /api/chat/[userId] — отримати переписку з конкретним другом
export async function GET(req: NextRequest, props: Context) {
  const { userId } = await props.params;
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const otherId = parseInt(userId);
  const myId = session.id;

  const messages = await prisma.message.findMany({
    where: {
      OR: [
        { sender_id: myId, receiver_id: otherId },
        { sender_id: otherId, receiver_id: myId },
      ],
    },
    orderBy: { created_at: "asc" },
    take: 100,
  });

  // Позначаємо отримані повідомлення як прочитані
  await prisma.message.updateMany({
    where: { sender_id: otherId, receiver_id: myId, is_read: false },
    data: { is_read: true },
  });

  return NextResponse.json(messages);
}

// POST /api/chat/[userId] — надіслати повідомлення
export async function POST(req: NextRequest, props: Context) {
  const { userId } = await props.params;
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const otherId = parseInt(userId);
  const myId = session.id;

  // Перевіряємо що вони друзі
  const friendship = await prisma.friendship.findFirst({
    where: {
      OR: [
        { user1_id: Math.min(myId, otherId), user2_id: Math.max(myId, otherId) },
      ],
    },
  });
  if (!friendship) return NextResponse.json({ error: "Ви не друзі" }, { status: 403 });

  const { content } = await req.json();
  if (!content?.trim()) return NextResponse.json({ error: "Порожнє повідомлення" }, { status: 400 });

  const message = await prisma.message.create({
    data: { content: content.trim(), sender_id: myId, receiver_id: otherId },
  });

  return NextResponse.json(message, { status: 201 });
}
