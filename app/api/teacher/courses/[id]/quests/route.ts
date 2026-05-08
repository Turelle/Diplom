import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/app/lib/prisma";
import { getTeacherSession } from "@/app/lib/session";

type Context = { params: Promise<{ id: string }> };

export async function POST(req: NextRequest, props: Context) {
  const params = await props.params;
  const session = await getTeacherSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const courseId = parseInt(params.id);
  if (isNaN(courseId)) return NextResponse.json({ error: "Invalid course ID" }, { status: 400 });

  const course = await prisma.course.findUnique({ where: { id: courseId } });
  if (!course) return NextResponse.json({ error: "Course not found" }, { status: 404 });
  if (course.teacher_id !== session.id) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  try {
    const body = await req.json();
    const { title, description, xp_reward, order } = body;

    if (!title || xp_reward === undefined) {
      return NextResponse.json({ error: "Title and XP reward are required" }, { status: 400 });
    }

    const maxOrderQuest = await prisma.quest.findFirst({
      where: { course_id: courseId },
      orderBy: { order: 'desc' },
    });
    
    const nextOrder = order !== undefined ? order : (maxOrderQuest ? maxOrderQuest.order + 1 : 0);

    const quest = await prisma.quest.create({
      data: {
        title,
        description: description || null,
        xp_reward: parseInt(xp_reward),
        order: nextOrder,
        course_id: courseId,
      },
    });

    return NextResponse.json(quest, { status: 201 });
  } catch (error) {
    console.error("Create quest error:", error);
    return NextResponse.json({ error: "Failed to create quest" }, { status: 500 });
  }
}
