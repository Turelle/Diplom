import { NextResponse } from "next/server";
import { prisma } from "@/app/lib/prisma";
import { getTeacherSession } from "@/app/lib/session";

// GET /api/teacher/profile — дані профілю викладача
export async function GET() {
  const session = await getTeacherSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const teacher = await prisma.teacher.findUnique({
    where: { id: session.id },
    select: { first_name: true, last_name: true, email: true, specialization: true, bio: true },
  });

  if (!teacher) return NextResponse.json({ error: "Not found" }, { status: 404 });

  return NextResponse.json({
    name: `${teacher.first_name} ${teacher.last_name}`,
    email: teacher.email,
    specialization: teacher.specialization,
    bio: teacher.bio,
  });
}
