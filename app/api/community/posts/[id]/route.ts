import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/app/lib/prisma";
import { getSession } from "@/app/lib/session";

type Context = { params: Promise<{ id: string }> };

// DELETE /api/community/posts/[id] — видалити свій пост
export async function DELETE(req: NextRequest, props: Context) {
  const { id } = await props.params;
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const post = await prisma.post.findUnique({ where: { id: parseInt(id) } });
  if (!post) return NextResponse.json({ error: "Post not found" }, { status: 404 });
  if (post.user_id !== session.id) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  // Cascade: delete comments first
  await prisma.comment.deleteMany({ where: { post_id: post.id } });
  await prisma.post.delete({ where: { id: post.id } });

  return NextResponse.json({ success: true });
}

// PUT /api/community/posts/[id] — редагувати свій пост
export async function PUT(req: NextRequest, props: Context) {
  const { id } = await props.params;
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const post = await prisma.post.findUnique({ where: { id: parseInt(id) } });
  if (!post) return NextResponse.json({ error: "Post not found" }, { status: 404 });
  if (post.user_id !== session.id) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { content } = await req.json();
  if (!content?.trim()) return NextResponse.json({ error: "Порожній пост" }, { status: 400 });

  const updated = await prisma.post.update({
    where: { id: post.id },
    data: { content: content.trim(), is_edited: true },
  });

  return NextResponse.json(updated);
}
