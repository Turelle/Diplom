import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/app/lib/prisma";
import { signToken } from "@/app/lib/auth";

export async function POST(req: Request) {
  try {
    const { email, password } = await req.json();

    if (!email || !password) {
      return NextResponse.json(
        { error: "Будь ласка, заповніть всі поля" },
        { status: 400 }
      );
    }

    const teacher = await prisma.teacher.findUnique({ where: { email } });

    if (!teacher) {
      return NextResponse.json(
        { error: "Невірний email або пароль" },
        { status: 401 }
      );
    }

    const passwordMatch = await bcrypt.compare(password, teacher.password);
    if (!passwordMatch) {
      return NextResponse.json(
        { error: "Невірний email або пароль" },
        { status: 401 }
      );
    }

    // Перевіряємо чи акаунт верифікований
    if (!teacher.is_approved) {
      return NextResponse.json(
        { error: "Ваш акаунт ще не верифіковано. Очікуйте підтвердження." },
        { status: 403 }
      );
    }

    // Створюємо JWT з роллю teacher
    const token = await signToken({
      id: teacher.id,
      email: teacher.email,
      role: "teacher",
    });

    const response = NextResponse.json(
      { message: "Вхід успішний" },
      { status: 200 }
    );

    // Записуємо в окрему куку щоб не конфліктувало зі студентом
    response.cookies.set("teacher_token", token, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });

    return response;
  } catch (error) {
    console.error("Помилка при вході викладача:", error);
    return NextResponse.json(
      { error: "Внутрішня помилка сервера" },
      { status: 500 }
    );
  }
}
