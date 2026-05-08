import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { prisma } from "@/app/lib/prisma";

// Перевіряємо httpOnly куку admin_session, яку встановлює /api/admin/login
async function checkAdminSession() {
  const cookieStore = await cookies();
  const session = cookieStore.get("admin_session")?.value;
  const expected = process.env.ADMIN_SECRET_KEY || "edusteam_admin_2024";
  return session === expected;
}

// GET — повертає весь список дозволених викладачів
export async function GET() {
  if (!(await checkAdminSession())) {
    return NextResponse.json({ error: "Немає доступу" }, { status: 403 });
  }

  const list = await prisma.allowedTeacher.findMany({
    orderBy: { created_at: "desc" },
  });

  return NextResponse.json(list);
}

// POST — додає email до вайтліcту
export async function POST(req: Request) {
  if (!(await checkAdminSession())) {
    return NextResponse.json({ error: "Немає доступу" }, { status: 403 });
  }

  const { email, fullName, notes } = await req.json();

  if (!email) {
    return NextResponse.json({ error: "Email обов'язковий" }, { status: 400 });
  }

  const existing = await prisma.allowedTeacher.findUnique({ where: { email } });
  if (existing) {
    return NextResponse.json({ error: "Цей email вже є у списку" }, { status: 400 });
  }

  const entry = await prisma.allowedTeacher.create({
    data: {
      email,
      full_name: fullName || null,
      notes: notes || null,
    },
  });

  return NextResponse.json(entry, { status: 201 });
}

// DELETE — видаляє email зі списку
export async function DELETE(req: Request) {
  if (!(await checkAdminSession())) {
    return NextResponse.json({ error: "Немає доступу" }, { status: 403 });
  }

  const { email } = await req.json();

  if (!email) {
    return NextResponse.json({ error: "Email обов'язковий" }, { status: 400 });
  }

  await prisma.allowedTeacher.delete({ where: { email } });

  return NextResponse.json({ message: "Видалено успішно" });
}
