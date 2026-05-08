import { NextResponse } from "next/server";
import { prisma } from "@/app/lib/prisma";
import { getSession } from "@/app/lib/session";

// GET /api/user/notifications — кількість вхідних заявок у друзі
export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ friend_requests: 0 });

  const count = await prisma.friendRequest.count({
    where: { receiver_id: session.id, status: "PENDING" },
  });

  return NextResponse.json({ friend_requests: count });
}
