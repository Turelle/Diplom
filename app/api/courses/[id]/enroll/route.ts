import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { verifyToken } from "@/app/lib/auth";
import { prisma } from "@/app/lib/prisma";
import { getSession } from "@/app/lib/session";
import { checkAndAwardAchievements } from "@/app/lib/achievements";

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("token")?.value;

    if (!token) {
      return NextResponse.json({ error: "Не авторизований" }, { status: 401 });
    }

    const user = await verifyToken(token);

    if (!user) {
      return NextResponse.json({ error: "Невалідний токен" }, { status: 401 });
    }

    const { id } = await params;
    const courseId = parseInt(id);

    const course = await prisma.course.findUnique({
      where: { id: courseId },
    });

    if (!course || !course.is_published) {
      return NextResponse.json({ error: "Курс не знайдено" }, { status: 404 });
    }

    const existingEnrollment = await prisma.enrollment.findUnique({
      where: { user_id_course_id: { user_id: user.id, course_id: courseId } },
    });

    if (existingEnrollment) {
      return NextResponse.json(
        { error: "Ти вже записаний на цей курс" },
        { status: 400 }
      );
    }

    const enrollment = await prisma.enrollment.create({
      data: { user_id: user.id, course_id: courseId },
    });

    // Перевіряємо та нараховуємо досягнення
    const earned_achievements = await checkAndAwardAchievements(user.id, prisma);

    return NextResponse.json(
      { message: "Успішно записаний на курс", enrollmentId: enrollment.id, earned_achievements },
      { status: 201 }
    );
  } catch (error) {
    console.error("Помилка при записі на курс:", error);
    return NextResponse.json(
      { error: "Внутрішня помилка сервера" },
      { status: 500 }
    );
  }
}

// DELETE — відписатись від курсу
export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const courseId = parseInt(id);
  if (isNaN(courseId)) return NextResponse.json({ error: "Invalid ID" }, { status: 400 });

  try {
    const enrollment = await prisma.enrollment.findUnique({
      where: { user_id_course_id: { user_id: session.id, course_id: courseId } },
    });
    if (!enrollment) return NextResponse.json({ error: "Not enrolled" }, { status: 404 });

    // Скидаємо виконані квести цього курсу
    const questIds = (await prisma.quest.findMany({
      where: { course_id: courseId },
      select: { id: true },
    })).map((q) => q.id);

    if (questIds.length > 0) {
      await prisma.userQuest.deleteMany({
        where: { user_id: session.id, quest_id: { in: questIds } },
      });
    }

    await prisma.enrollment.delete({
      where: { user_id_course_id: { user_id: session.id, course_id: courseId } },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Unenroll error:", error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
