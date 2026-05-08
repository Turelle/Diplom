import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/app/lib/prisma";
import { getTeacherSession } from "@/app/lib/session";

type Context = { params: Promise<{ id: string }> };

export async function GET(req: NextRequest, props: Context) {
  const params = await props.params;
  const session = await getTeacherSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const courseId = parseInt(params.id);
  if (isNaN(courseId)) return NextResponse.json({ error: "Invalid course ID" }, { status: 400 });

  const course = await prisma.course.findUnique({
    where: { id: courseId },
    include: { quests: { orderBy: { order: 'asc' } }, category: true, difficulty: true },
  });

  if (!course) return NextResponse.json({ error: "Course not found" }, { status: 404 });
  if (course.teacher_id !== session.id) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  return NextResponse.json(course);
}

export async function PUT(req: NextRequest, props: Context) {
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
    const updatedCourse = await prisma.course.update({
      where: { id: courseId },
      data: {
        title: body.title !== undefined ? body.title : course.title,
        description: body.description !== undefined ? body.description : course.description,
        category_id: body.categoryId !== undefined ? body.categoryId : course.category_id,
        difficulty_id: body.difficultyId !== undefined ? body.difficultyId : course.difficulty_id,
        is_published: body.isPublished !== undefined ? body.isPublished : course.is_published,
      },
    });
    return NextResponse.json(updatedCourse);
  } catch (error) {
    return NextResponse.json({ error: "Update failed" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, props: Context) {
  const params = await props.params;
  const session = await getTeacherSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const courseId = parseInt(params.id);
  if (isNaN(courseId)) return NextResponse.json({ error: "Invalid course ID" }, { status: 400 });

  const course = await prisma.course.findUnique({ where: { id: courseId } });
  if (!course) return NextResponse.json({ error: "Course not found" }, { status: 404 });
  if (course.teacher_id !== session.id) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  try {
    await prisma.$transaction(async (tx) => {
      // 1. Знаходимо всі квести курсу
      const questIds = (await tx.quest.findMany({
        where: { course_id: courseId },
        select: { id: true },
      })).map(q => q.id);

      // 2. Видаляємо виконані квести студентів
      if (questIds.length > 0) {
        await tx.userQuest.deleteMany({ where: { quest_id: { in: questIds } } });
      }

      // 3. Видаляємо записи студентів на курс
      await tx.enrollment.deleteMany({ where: { course_id: courseId } });

      // 4. Видаляємо квести
      await tx.quest.deleteMany({ where: { course_id: courseId } });

      // 5. Видаляємо сам курс
      await tx.course.delete({ where: { id: courseId } });
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Delete course error:", error);
    return NextResponse.json({ error: "Delete failed" }, { status: 500 });
  }
}
