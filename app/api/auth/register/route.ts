import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "../../../lib/prisma"; // Исправленный относительный путь

export async function POST(req: Request) {
  try {
    // Получаем данные из тела запроса
    const { email, password, firstName, lastName } = await req.json();

    // Валидация: проверяем, что все поля заполнены
    if (!email || !password || !firstName || !lastName) {
      return NextResponse.json(
        { error: "Будь ласка, заповніть усі поля" },
        { status: 400 }
      );
    }

    // 1. Проверяем, существует ли уже такой пользователь
    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      return NextResponse.json(
        { error: "Користувач з таким email вже існує" },
        { status: 400 }
      );
    }

    // 2. Хешируем пароль (безопасность данных!)
    const hashedPassword = await bcrypt.hash(password, 10);

    // 3. Создаем пользователя и профиль в одной операции
    const newUser = await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        first_name: firstName,
        last_name: lastName,
        profile: {
          create: {
            visibility: "public",
          },
        },
      },
    });

    // Возвращаем успешный ответ
    return NextResponse.json(
      { message: "Користувач успішно створений", userId: newUser.id },
      { status: 201 }
    );

  } catch (error) {
    console.error("Помилка при реєстрації:", error);
    return NextResponse.json(
      { error: "Внутрішня помилка сервера" },
      { status: 500 }
    );
  }
}