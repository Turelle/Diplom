import { cookies } from "next/headers";
import { verifyToken } from "./auth";

// Для студентів — читає куку "token"
export async function getSession() {
  const cookieStore = await cookies();
  const token = cookieStore.get("token")?.value;
  if (!token) return null;
  return await verifyToken(token);
}

// Для викладачів — читає куку "teacher_token"
export async function getTeacherSession() {
  const cookieStore = await cookies();
  const token = cookieStore.get("teacher_token")?.value;
  if (!token) return null;
  const payload = await verifyToken(token);
  if (!payload) return null;
  // Приймаємо і токени з role="teacher" і без (старіші)
  return payload;
}

// Для спільних сторінок — перевіряє обидва токени
// ВАЖЛИВО: спочатку teacher_token, потім student token
export async function getAnySession(): Promise<{ id: number; role: "student" | "teacher" } | null> {
  const cookieStore = await cookies();

  // Спочатку перевіряємо викладацький токен
  const teacherToken = cookieStore.get("teacher_token")?.value;
  if (teacherToken) {
    const payload = await verifyToken(teacherToken);
    if (payload) {
      console.log("[getAnySession] Found teacher_token, id:", payload.id);
      return { id: payload.id, role: "teacher" };
    }
  }

  // Потім студентський токен
  const studentToken = cookieStore.get("token")?.value;
  if (studentToken) {
    const payload = await verifyToken(studentToken);
    if (payload) {
      console.log("[getAnySession] Found student token, id:", payload.id);
      return { id: payload.id, role: "student" };
    }
  }

  console.log("[getAnySession] No valid session found");
  return null;
}
