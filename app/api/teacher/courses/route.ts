import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/app/lib/prisma";
import { getTeacherSession } from "@/app/lib/session";

// POST /api/teacher/courses — створити новий курс
export async function POST(req: NextRequest) {
  const session = await getTeacherSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await req.json();
    const { title, description, categoryId, difficultyId, isPublished } = body;

    if (!title || !description || !categoryId || !difficultyId) {
      return NextResponse.json({ error: "Всі поля обов'язкові" }, { status: 400 });
    }

    const course = await prisma.course.create({
      data: {
        title,
        description,
        category_id: categoryId,
        difficulty_id: difficultyId,
        teacher_id: session.id,
        is_published: isPublished ?? false,
      },
    });

    return NextResponse.json(course, { status: 201 });
  } catch (error) {
    console.error("Create course error:", error);
    return NextResponse.json({ error: "Помилка при створенні курсу" }, { status: 500 });
  }
}

// GET /api/teacher/courses — список курсів викладача
export async function GET() {
  const session = await getTeacherSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const courses = await prisma.course.findMany({
    where: { teacher_id: session.id },
    include: { category: true, difficulty: true, enrollments: true, quests: true },
    orderBy: { created_at: "desc" },
  });

  return NextResponse.json(courses);
}
