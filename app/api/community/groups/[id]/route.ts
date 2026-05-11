import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/app/lib/prisma";
import { getAnySession } from "@/app/lib/session";

type Context = { params: Promise<{ id: string }> };

// PUT /api/community/groups/[id] — оновлення аватарки та опису групи (тільки творець)
export async function PUT(req: NextRequest, props: Context) {
  const { id } = await props.params;
  const session = await getAnySession();
  if (!session || session.role !== "student") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const groupId = parseInt(id);
  const group = await prisma.communityGroup.findUnique({ where: { id: groupId } });
  if (!group) return NextResponse.json({ error: "Групу не знайдено" }, { status: 404 });
  if (group.creator_id !== session.id) return NextResponse.json({ error: "Тільки творець може редагувати групу" }, { status: 403 });

  const { name, description, avatar_url } = await req.json();

  const updated = await prisma.communityGroup.update({
    where: { id: groupId },
    data: {
      ...(name !== undefined ? { name } : {}),
      ...(description !== undefined ? { description } : {}),
      ...(avatar_url !== undefined ? { avatar_url } : {}),
    },
  });
  return NextResponse.json(updated);
}
