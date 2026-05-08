import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const { password } = await req.json();

  const adminPassword = process.env.ADMIN_SECRET_KEY || "edusteam_admin_2024";

  if (password !== adminPassword) {
    return NextResponse.json({ error: "Невірний пароль" }, { status: 401 });
  }

  const response = NextResponse.json({ message: "Вхід успішний" });

  // Ставимо просту httpOnly куку для захисту адмін-сторінок
  response.cookies.set("admin_session", adminPassword, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 8, // 8 годин
  });

  return response;
}
