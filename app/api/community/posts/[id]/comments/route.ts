import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/app/lib/prisma";
import { getSession } from "@/app/lib/session";

type Context = { params: Promise<{ id: string }> };

// GET /api/community/posts/[id]/comments
export async function GET(req: NextRequest, props: Context) {
  const { id } = await props.params;
  const postId = parseInt(id);

  const comments = await prisma.comment.findMany({
    where: { post_id: postId },
    include: { user: { select: { first_name: true, last_name: true, level: true } } },
    orderBy: { created_at: "asc" },
  });

  return NextResponse.json(comments);
}

// POST /api/community/posts/[id]/comments
export async function POST(req: NextRequest, props: Context) {
  const { id } = await props.params;
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { content } = await req.json();
  if (!content?.trim()) return NextResponse.json({ error: "Порожній коментар" }, { status: 400 });

  const comment = await prisma.comment.create({
    data: { content: content.trim(), user_id: session.id, post_id: parseInt(id) },
    include: { user: { select: { first_name: true, last_name: true, level: true } } },
  });

  return NextResponse.json(comment, { status: 201 });
}
