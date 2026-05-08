import { NextResponse } from "next/server";

export async function POST() {
  const response = NextResponse.json({ message: "Вийшли" });
  response.cookies.set("admin_session", "", { httpOnly: true, maxAge: 0, path: "/" });
  return response;
}
