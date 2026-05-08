import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "../../../lib/prisma";
import { signToken } from "../../../lib/auth";

export async function POST(req: Request) {
  try {
    const { email, password } = await req.json();

    if (!email || !password) {
      return NextResponse.json(
        { error: "Будь ласка, заповніть всі поля" },
        { status: 400 }
      );
    }

    // 1. Ищем пользователя по email
    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      return NextResponse.json(
        { error: "Невірний email або пароль" },
        { status: 401 }
      );
    }

    // 2. Сравниваем пароль с хешом
    const passwordMatch = await bcrypt.compare(password, user.password);

    if (!passwordMatch) {
      return NextResponse.json(
        { error: "Невірний email або пароль" },
        { status: 401 }
      );
    }

    // 3. Создаём JWT токен с id и email пользователя
    const token = await signToken({ id: user.id, email: user.email });

    // 4. Создаём ответ и записываем токен в httpOnly куку
    const response = NextResponse.json(
      { message: "Вхід успішний" },
      { status: 200 }
    );

    response.cookies.set("token", token, {
      httpOnly: true,   // JS на клиенте не сможет прочитать куку
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7, // 7 дней в секундах
    });

    return response;

  } catch (error) {
    console.error("Помилка при вході:", error);
    return NextResponse.json(
      { error: "Внутрішня помилка сервера" },
      { status: 500 }
    );
  }
}
