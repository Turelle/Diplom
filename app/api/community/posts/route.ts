import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { verifyToken } from "@/app/lib/auth";
import { prisma } from "@/app/lib/prisma";

export async function POST(req: Request) {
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

    const { content, media_url, group_id } = await req.json();

    if (!content && !media_url) {
      return NextResponse.json({ error: "Текст поста або медіа не може бути порожнім" }, { status: 400 });
    }

    if (content && content.length > 500) {
      return NextResponse.json({ error: "Пост не може перевищувати 500 символів" }, { status: 400 });
    }

    const post = await prisma.post.create({
      data: {
        content: content ? content.trim() : "",
        user_id: user.id,
        media_url: media_url || null,
        group_id: group_id || null,
      },
      include: {
        user: {
          select: { first_name: true, last_name: true, level: true },
        },
      },
    });

    return NextResponse.json(post, { status: 201 });
  } catch (error) {
    console.error("Помилка при створенні поста:", error);
    return NextResponse.json({ error: "Внутрішня помилка сервера" }, { status: 500 });
  }
}
