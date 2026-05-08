import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/app/lib/prisma";

export async function POST(req: Request) {
  try {
    const { email, password, firstName, lastName, specialization, bio } = await req.json();

    if (!email || !password || !firstName || !lastName) {
      return NextResponse.json(
        { error: "Будь ласка, заповніть всі обов'язкові поля" },
        { status: 400 }
      );
    }

    if (password.length < 8) {
      return NextResponse.json(
        { error: "Пароль має бути не менше 8 символів" },
        { status: 400 }
      );
    }

    // 1. Перевіряємо чи email є у вайтліcті дозволених викладачів
    const allowed = await prisma.allowedTeacher.findUnique({
      where: { email },
    });

    if (!allowed) {
      return NextResponse.json(
        {
          error:
            "Ваш email не знайдено у списку дозволених викладачів. " +
            "Зверніться до адміністратора платформи.",
        },
        { status: 403 }
      );
    }

    // 2. Перевіряємо чи викладач вже зареєстрований
    const existing = await prisma.teacher.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json(
        { error: "Викладач з таким email вже існує" },
        { status: 400 }
      );
    }

    // 3. Email є у вайтліcті → автоматично схвалюємо
    // В майбутньому: Llama 3 буде використовуватись для генерації ачівок
    // та модерації спільноти, але НЕ для верифікації (вайтліcт достатній)
    const hashedPassword = await bcrypt.hash(password, 10);

    await prisma.teacher.create({
      data: {
        first_name: firstName,
        last_name: lastName,
        email,
        password: hashedPassword,
        specialization: specialization || null,
        bio: bio || null,
        is_approved: true, // Автоматично схвалено — email перевірений вайтліcтом
      },
    });

    return NextResponse.json(
      {
        message: "Вітаємо! Ваш акаунт викладача успішно створено та активовано. Можете увійти.",
        approved: true,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Помилка при реєстрації викладача:", error);
    return NextResponse.json(
      { error: "Внутрішня помилка сервера" },
      { status: 500 }
    );
  }
}
