import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/app/lib/prisma";
import { getSession } from "@/app/lib/session";
import { writeFile, mkdir } from "fs/promises";
import { join } from "path";

type Context = { params: Promise<{ id: string }> };

// GET /api/quests/[id]/attachments
export async function GET(req: NextRequest, props: Context) {
  const { id } = await props.params;
  const attachments = await prisma.questAttachment.findMany({
    where: { quest_id: parseInt(id) },
    orderBy: { created_at: "asc" },
  });
  return NextResponse.json(attachments);
}

// POST /api/quests/[id]/attachments — завантаження файлу
export async function POST(req: NextRequest, props: Context) {
  const { id } = await props.params;
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const formData = await req.formData();
    const file = formData.get("file") as File | null;
    if (!file) return NextResponse.json({ error: "Файл не знайдено" }, { status: 400 });

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const ext = file.name.split(".").pop();
    const fileName = `${crypto.randomUUID()}.${ext}`;

    const uploadDir = join(process.cwd(), "public", "uploads", "quests");
    await mkdir(uploadDir, { recursive: true });
    await writeFile(join(uploadDir, fileName), buffer);

    const fileUrl = `/uploads/quests/${fileName}`;
    const attachment = await prisma.questAttachment.create({
      data: {
        file_url: fileUrl,
        file_name: file.name,
        user_id: session.id,
        quest_id: parseInt(id),
      },
    });
    return NextResponse.json(attachment, { status: 201 });
  } catch (error) {
    console.error("Upload error:", error);
    return NextResponse.json({ error: "Помилка завантаження" }, { status: 500 });
  }
}
