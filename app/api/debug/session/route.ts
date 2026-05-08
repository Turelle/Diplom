import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { verifyToken } from "@/app/lib/auth";

export async function GET() {
  const cookieStore = await cookies();
  const allCookies = cookieStore.getAll();

  const teacherToken = cookieStore.get("teacher_token")?.value;
  const studentToken = cookieStore.get("token")?.value;

  let teacherPayload = null;
  let studentPayload = null;
  let teacherError = null;
  let studentError = null;

  if (teacherToken) {
    try { teacherPayload = await verifyToken(teacherToken); }
    catch(e) { teacherError = String(e); }
  }
  if (studentToken) {
    try { studentPayload = await verifyToken(studentToken); }
    catch(e) { studentError = String(e); }
  }

  return NextResponse.json({
    cookieNames: allCookies.map(c => c.name),
    teacher: {
      tokenPresent: !!teacherToken,
      tokenPreview: teacherToken ? teacherToken.slice(0, 30) + "..." : null,
      payload: teacherPayload,
      error: teacherError,
    },
    student: {
      tokenPresent: !!studentToken,
      tokenPreview: studentToken ? studentToken.slice(0, 30) + "..." : null,
      payload: studentPayload,
      error: studentError,
    },
  });
}
