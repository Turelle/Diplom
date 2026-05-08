import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/app/lib/prisma";

const GLOBAL_ACHIEVEMENTS = [
  { name: "Перший крок", description: "Запишіться на свій перший курс", icon: "🚀" },
  { name: "Перша перемога", description: "Завершіть свій перший квест", icon: "⚔️" },
  { name: "Новачок", description: "Досягніть 2-го рівня", icon: "🌱" },
  { name: "Допитливий розум", description: "Запишіться на 3 різних курси", icon: "🔍" },
  { name: "Колекціонер знань", description: "Запишіться на 5 різних курсів", icon: "📚" },
  { name: "Перший курс завершено", description: "Виконайте всі квести хоча б одного курсу", icon: "🎓" },
  { name: "Марафонець", description: "Проведіть 60 хвилин на платформі", icon: "⏱️" },
  { name: "Невтомний учень", description: "Проведіть 10 годин на платформі", icon: "🏃" },
  { name: "XP Гравець", description: "Наберіть 100 XP", icon: "💎" },
  { name: "Досвідчений", description: "Наберіть 500 XP", icon: "⭐" },
  { name: "Майстер EduSteam", description: "Наберіть 1000 XP", icon: "👑" },
  { name: "Легенда", description: "Досягніть 10-го рівня", icon: "🏆" },
  { name: "Знайомий", description: "Додайте першого друга", icon: "🤝" },
  { name: "Соціальний метелик", description: "Додайте 5 друзів", icon: "🦋" },
  { name: "Перший пост", description: "Опублікуйте пост у спільноті", icon: "📢" },
  { name: "Активний член", description: "Вступіть до спільної групи", icon: "👥" },
  { name: "Нічна сова", description: "???", icon: "🦉" },
  { name: "Ранковий птах", description: "???", icon: "🐦" },
  { name: "Перфекціоніст", description: "???", icon: "✨" },
];

// GET — отримати всі досягнення
export async function GET() {
  const achievements = await prisma.achievement.findMany({
    orderBy: { id: "asc" },
  });
  return NextResponse.json(achievements);
}

// POST — сід глобальних досягнень (лише якщо ще не існують)
export async function POST(req: NextRequest) {
  // Проста перевірка - лише якщо надіслати admin ключ
  const { searchParams } = new URL(req.url);
  const key = searchParams.get("key");
  if (key !== process.env.ADMIN_SECRET_KEY) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const results = { created: 0, skipped: 0 };

  for (const achievement of GLOBAL_ACHIEVEMENTS) {
    const existing = await prisma.achievement.findFirst({
      where: { name: achievement.name, course_id: null },
    });
    if (!existing) {
      await prisma.achievement.create({ data: achievement });
      results.created++;
    } else {
      results.skipped++;
    }
  }

  return NextResponse.json({ success: true, ...results });
}
