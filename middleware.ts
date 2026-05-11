import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { verifyToken } from "./app/lib/auth";

// Список маршрутів що потребують авторизації
const protectedRoutes = ["/dashboard", "/home", "/community", "/chat", "/friends", "/settings", "/courses/create", "/achievements"];
const teacherRoutes = ["/teacher/home", "/teacher/courses", "/teacher/groups", "/teacher/profile", "/teacher/settings"];


export async function middleware(request: NextRequest) {
  const token = request.cookies.get("token")?.value;
  const pathname = request.nextUrl.pathname;

  // Проверяем токен только если он вообще есть
  const user = token ? await verifyToken(token) : null;

  // Если пытается открыть защищённую страницу без авторизации — на логин
  const isProtected = protectedRoutes.some((route) =>
    pathname.startsWith(route)
  );

  if (isProtected && !user) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  // Если уже залогинен и идёт на логин/регистрацию/главную — на дашборд
  // Для "/" используем точное совпадение, иначе startsWith("/") захватит все пути
  const isAuthRoute =
    pathname === "/" ||
    pathname.startsWith("/login") ||
    pathname.startsWith("/register");

  if (isAuthRoute && user) {
    return NextResponse.redirect(new URL("/home", request.url));
  }

  // Захист маршрутів викладача — перевіряємо teacher_token
  const isTeacherRoute = teacherRoutes.some((route) =>
    pathname.startsWith(route)
  );

  if (isTeacherRoute) {
    const teacherToken = request.cookies.get("teacher_token")?.value;
    const teacherUser = teacherToken ? await verifyToken(teacherToken) : null;
    if (!teacherUser || teacherUser.role !== "teacher") {
      return NextResponse.redirect(new URL("/teacher/login", request.url));
    }
  }

  // Захист адмін-сторінок — перевіряємо admin_session куку
  const isAdminRoute = pathname.startsWith("/admin") && !pathname.startsWith("/admin/login");

  if (isAdminRoute) {
    const adminSession = request.cookies.get("admin_session")?.value;
    const adminKey = process.env.ADMIN_SECRET_KEY || "edusteam_admin_2024";
    if (adminSession !== adminKey) {
      return NextResponse.redirect(new URL("/admin/login", request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    // Запускаем proxy на всех страницах кроме статики и API
    "/((?!api|_next/static|_next/image|favicon.ico).*)",
  ],
};
