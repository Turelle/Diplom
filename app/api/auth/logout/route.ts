import { NextResponse } from "next/server";

export async function POST() {
  const response = NextResponse.json(
    { message: "Вихід успішний" },
    { status: 200 }
  );

  // Удаляем куку с токеном, выставляя maxAge = 0
  response.cookies.set("token", "", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });

  return response;
}
