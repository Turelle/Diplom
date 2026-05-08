import { NextResponse } from "next/server";
import { writeFile, mkdir } from "fs/promises";
import { join } from "path";
import { randomUUID } from "crypto";
import { verifyToken } from "@/app/lib/auth";

export async function POST(req: Request) {
  try {
    // Basic auth check
    const token = req.headers.get("cookie")?.split("; ").find(r => r.startsWith("token="))?.split("=")[1];
    const user = token ? await verifyToken(token) : null;
    
    if (!user) {
      return NextResponse.json({ error: "Неавторизовано" }, { status: 401 });
    }

    const formData = await req.formData();
    const file = formData.get("file") as File;

    if (!file) {
      return NextResponse.json({ error: "Файл не знайдено" }, { status: 400 });
    }

    // Check size (5 MB limit)
    if (file.size > 5 * 1024 * 1024) {
      return NextResponse.json({ error: "Файл занадто великий (макс. 5 МБ)" }, { status: 400 });
    }

    // Check type
    const validTypes = ["image/jpeg", "image/png", "image/gif", "image/webp"];
    if (!validTypes.includes(file.type)) {
      return NextResponse.json({ error: "Недопустимий формат файлу. Тільки JPG, PNG, GIF, WEBP." }, { status: 400 });
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // Generate unique name
    const ext = file.name.split('.').pop() || "jpg";
    const fileName = `${randomUUID()}.${ext}`;
    
    const uploadsDir = join(process.cwd(), "public", "uploads");
    
    // Ensure dir exists
    try {
      await mkdir(uploadsDir, { recursive: true });
    } catch (e) {
      // Ignored
    }

    const filePath = join(uploadsDir, fileName);
    await writeFile(filePath, buffer);

    return NextResponse.json({ url: `/uploads/${fileName}` });
  } catch (error) {
    console.error("Upload error:", error);
    return NextResponse.json({ error: "Помилка при завантаженні файлу" }, { status: 500 });
  }
}
