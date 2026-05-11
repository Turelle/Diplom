import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/app/lib/prisma";
import { getSession } from "@/app/lib/session";

type Context = { params: Promise<{ id: string }> };

// GET /api/quests/[id]/comments
export async function GET(req: NextRequest, props: Context) {
  const { id } = await props.params;
  const comments = await prisma.questComment.findMany({
    where: { quest_id: parseInt(id) },
    include: {
      user: { select: { id: true, first_name: true, last_name: true, level: true, profile: { select: { avatar_url: true } } } },
    },
    orderBy: { created_at: "asc" },
  });
  return NextResponse.json(comments);
}

// POST /api/quests/[id]/comments
export async function POST(req: NextRequest, props: Context) {
  const { id } = await props.params;
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { content } = await req.json();
  if (!content?.trim()) return NextResponse.json({ error: "Порожній коментар" }, { status: 400 });

  const comment = await prisma.questComment.create({
    data: { content: content.trim(), user_id: session.id, quest_id: parseInt(id) },
    include: {
      user: { select: { id: true, first_name: true, last_name: true, level: true, profile: { select: { avatar_url: true } } } },
    },
  });
  return NextResponse.json(comment, { status: 201 });
}
