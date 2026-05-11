import { NextResponse } from "next/server";
import { prisma } from "@/app/lib/prisma";
import { getSession } from "@/app/lib/session";

// GET /api/chat — список друзів з останніми повідомленнями та кількістю непрочитаних
export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json([], { status: 200 });

  const myId = session.id;

  const friendships = await prisma.friendship.findMany({
    where: {
      OR: [{ user1_id: session.id }, { user2_id: session.id }],
    },
    include: {
      user1: { select: { id: true, first_name: true, last_name: true, level: true, profile: { select: { avatar_url: true } } } },
      user2: { select: { id: true, first_name: true, last_name: true, level: true, profile: { select: { avatar_url: true } } } },
    },
  });

  const contacts = await Promise.all(
    friendships.map(async (f) => {
      const friend = f.user1_id === myId ? f.user2 : f.user1;

      const lastMessage = await prisma.message.findFirst({
        where: {
          OR: [
            { sender_id: myId, receiver_id: friend.id },
            { sender_id: friend.id, receiver_id: myId },
          ],
        },
        orderBy: { created_at: "desc" },
      });

      const unreadCount = await prisma.message.count({
        where: { sender_id: friend.id, receiver_id: myId, is_read: false },
      });

      return { friend, lastMessage, unreadCount };
    })
  );

  // Сортуємо: спочатку ті з кого є повідомлення (за датою), потім ті без
  contacts.sort((a, b) => {
    if (!a.lastMessage && !b.lastMessage) return 0;
    if (!a.lastMessage) return 1;
    if (!b.lastMessage) return -1;
    return new Date(b.lastMessage.created_at).getTime() - new Date(a.lastMessage.created_at).getTime();
  });

  return NextResponse.json(contacts);
}
