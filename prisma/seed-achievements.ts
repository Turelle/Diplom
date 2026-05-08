/**
 * seed-achievements.ts
 * Запустити: npx ts-node --compiler-options '{"module":"CommonJS"}' prisma/seed-achievements.ts
 * або: npx tsx prisma/seed-achievements.ts
 */
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const GLOBAL_ACHIEVEMENTS = [
  // === Початківець ===
  { name: "Перший крок", description: "Запишіться на свій перший курс", icon: "🚀" },
  { name: "Перша перемога", description: "Завершіть свій перший квест", icon: "⚔️" },
  { name: "Новачок", description: "Досягніть 2-го рівня", icon: "🌱" },

  // === Навчання ===
  { name: "Допитливий розум", description: "Запишіться на 3 різних курси", icon: "🔍" },
  { name: "Колекціонер знань", description: "Запишіться на 5 різних курсів", icon: "📚" },
  { name: "Перший курс завершено", description: "Виконайте всі квести хоча б одного курсу", icon: "🎓" },
  { name: "Марафонець", description: "Проведіть 60 хвилин на платформі", icon: "⏱️" },
  { name: "Невтомний учень", description: "Проведіть 10 годин на платформі", icon: "🏃" },

  // === XP та рівні ===
  { name: "XP Гравець", description: "Наберіть 100 XP", icon: "💎" },
  { name: "Досвідчений", description: "Наберіть 500 XP", icon: "⭐" },
  { name: "Майстер EduSteam", description: "Наберіть 1000 XP", icon: "👑" },
  { name: "Легенда", description: "Досягніть 10-го рівня", icon: "🏆" },

  // === Спільнота ===
  { name: "Знайомий", description: "Додайте першого друга", icon: "🤝" },
  { name: "Соціальний метелик", description: "Додайте 5 друзів", icon: "🦋" },
  { name: "Перший пост", description: "Опублікуйте пост у спільноті", icon: "📢" },
  { name: "Активний член", description: "Вступіть до спільної групи", icon: "👥" },

  // === Секретні ===
  { name: "Нічна сова", description: "???", icon: "🦉" },
  { name: "Ранковий птах", description: "???", icon: "🐦" },
  { name: "Перфекціоніст", description: "???", icon: "✨" },
];

async function main() {
  console.log("🌱 Seeding achievements...");

  let created = 0;
  let skipped = 0;

  for (const achievement of GLOBAL_ACHIEVEMENTS) {
    const existing = await prisma.achievement.findFirst({
      where: { name: achievement.name, course_id: null },
    });

    if (!existing) {
      await prisma.achievement.create({ data: achievement });
      console.log(`  ✅ Created: ${achievement.icon} ${achievement.name}`);
      created++;
    } else {
      console.log(`  ⏭️  Skipped (exists): ${achievement.name}`);
      skipped++;
    }
  }

  console.log(`\n🎉 Done! Created: ${created}, Skipped: ${skipped}`);
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
