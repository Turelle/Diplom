import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/app/lib/prisma";
import { getSession } from "@/app/lib/session";

type Context = { params: Promise<{ id: string }> };

// PATCH /api/courses/[id]/time — додати хвилини до enrollment
export async function PATCH(req: NextRequest, props: Context) {
  const params = await props.params;
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const courseId = parseInt(params.id);
  if (isNaN(courseId)) return NextResponse.json({ error: "Invalid course ID" }, { status: 400 });

  try {
    const body = await req.json();
    const minutes = parseInt(body.minutes);
    if (!minutes || minutes <= 0 || minutes > 60) {
      return NextResponse.json({ error: "Invalid minutes value" }, { status: 400 });
    }

    // Оновлюємо тільки якщо студент записаний на курс
    const enrollment = await prisma.enrollment.findUnique({
      where: { user_id_course_id: { user_id: session.id, course_id: courseId } },
    });

    if (!enrollment) {
      return NextResponse.json({ error: "Not enrolled" }, { status: 403 });
    }

    const updated = await prisma.enrollment.update({
      where: { user_id_course_id: { user_id: session.id, course_id: courseId } },
      data: { total_minutes: { increment: minutes } },
    });

    return NextResponse.json({ total_minutes: updated.total_minutes });
  } catch (error) {
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

// GET /api/courses/[id]/time — отримати поточний час
export async function GET(req: NextRequest, props: Context) {
  const params = await props.params;
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const courseId = parseInt(params.id);
  if (isNaN(courseId)) return NextResponse.json({ error: "Invalid" }, { status: 400 });

  const enrollment = await prisma.enrollment.findUnique({
    where: { user_id_course_id: { user_id: session.id, course_id: courseId } },
    select: { total_minutes: true },
  });

  if (!enrollment) return NextResponse.json({ total_minutes: 0 });
  return NextResponse.json({ total_minutes: enrollment.total_minutes });
}
