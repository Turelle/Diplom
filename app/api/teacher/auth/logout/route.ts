import { NextResponse } from "next/server";

export async function POST() {
  const response = NextResponse.redirect(new URL("/teacher/login", process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000"));
  response.cookies.set("teacher_token", "", {
    httpOnly: true,
    maxAge: 0,
    path: "/",
  });
  return response;
}

// Підтримка GET на випадок прямої навігації
export async function GET() {
  const response = NextResponse.redirect(new URL("/teacher/login", process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000"));
  response.cookies.set("teacher_token", "", {
    httpOnly: true,
    maxAge: 0,
    path: "/",
  });
  return response;
}
