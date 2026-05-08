import { NextResponse } from "next/server";
import { prisma } from "@/app/lib/prisma";

// Повертає категорії та рівні складності для форми створення курсу
export async function GET() {
  try {
    const [categories, difficulties] = await Promise.all([
      prisma.category.findMany({ orderBy: { name: "asc" } }),
      prisma.difficulty.findMany({ orderBy: { id: "asc" } }),
    ]);
    return NextResponse.json({ categories, difficulties });
  } catch (error) {
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
