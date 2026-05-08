// Скрипт для заповнення бази даних тестовими даними
// Запуск: npx prisma db seed

import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";
import "dotenv/config";

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log("Починаємо заповнення бази даних...");

  // 1. Категорії курсів
  const categories = await Promise.all([
    prisma.category.upsert({
      where: { name: "Програмування" },
      update: {},
      create: { name: "Програмування" },
    }),
    prisma.category.upsert({
      where: { name: "Дизайн" },
      update: {},
      create: { name: "Дизайн" },
    }),
    prisma.category.upsert({
      where: { name: "Математика" },
      update: {},
      create: { name: "Математика" },
    }),
  ]);

  console.log(`✓ Категорії створені: ${categories.map((c) => c.name).join(", ")}`);

  // 2. Рівні складності
  const difficulties = await Promise.all([
    prisma.difficulty.upsert({
      where: { level: "Новачок" },
      update: {},
      create: { level: "Новачок" },
    }),
    prisma.difficulty.upsert({
      where: { level: "Спеціаліст" },
      update: {},
      create: { level: "Спеціаліст" },
    }),
    prisma.difficulty.upsert({
      where: { level: "Майстер" },
      update: {},
      create: { level: "Майстер" },
    }),
  ]);

  console.log(`✓ Складності створені: ${difficulties.map((d) => d.level).join(", ")}`);

  // 3. Викладач
  const teacher = await prisma.teacher.upsert({
    where: { email: "o.ivanchenko@edusteam.ua" },
    update: {},
    create: {
      first_name: "Олег",
      last_name: "Іванченко",
      email: "o.ivanchenko@edusteam.ua",
      password: "hashed_password_placeholder",
      specialization: "Веб-розробка та алгоритми",
      bio: "Досвідчений викладач з 10-річним стажем у сфері програмування та математики.",
    },
  });

  console.log(`✓ Викладач створений: ${teacher.first_name} ${teacher.last_name}`);

  // 4. Курси
  const [categoryProg, categoryDesign, categoryMath] = categories;
  const [diffBeginner, diffSpecialist, diffMaster] = difficulties;

  // Курс 1: Основи Python
  const course1 = await prisma.course.upsert({
    where: { id: 1 },
    update: {},
    create: {
      title: "Основи Python",
      description:
        "Ідеальний старт для тих, хто хоче навчитися програмувати. Вивчиш змінні, умови, цикли та функції на прикладах реальних задач.",
      is_published: true,
      teacher_id: teacher.id,
      category_id: categoryProg.id,
      difficulty_id: diffBeginner.id,
    },
  });

  await prisma.quest.createMany({
    skipDuplicates: true,
    data: [
      {
        title: "Привіт, світ!",
        description: "Напиши свою першу програму та виведи текст на екран.",
        xp_reward: 50,
        order: 1,
        course_id: course1.id,
      },
      {
        title: "Змінні та типи даних",
        description: "Дізнайся про рядки, числа та булеві значення.",
        xp_reward: 75,
        order: 2,
        course_id: course1.id,
      },
      {
        title: "Умови та цикли",
        description: "Навчися керувати потоком виконання програми.",
        xp_reward: 100,
        order: 3,
        course_id: course1.id,
      },
      {
        title: "Функції",
        description: "Організуй код у повторно використовувані блоки.",
        xp_reward: 125,
        order: 4,
        course_id: course1.id,
      },
    ],
  });

  // Курс 2: Веб-розробка HTML/CSS
  const course2 = await prisma.course.upsert({
    where: { id: 2 },
    update: {},
    create: {
      title: "Веб-розробка: HTML та CSS",
      description:
        "Навчись створювати красиві та адаптивні веб-сторінки з нуля. Від базової розмітки до сучасного Flexbox і Grid.",
      is_published: true,
      teacher_id: teacher.id,
      category_id: categoryProg.id,
      difficulty_id: diffBeginner.id,
    },
  });

  await prisma.quest.createMany({
    skipDuplicates: true,
    data: [
      {
        title: "Структура HTML-документа",
        description: "Дізнайся про теги, атрибути та структуру сторінки.",
        xp_reward: 50,
        order: 1,
        course_id: course2.id,
      },
      {
        title: "CSS: стилі та кольори",
        description: "Навчись змінювати зовнішній вигляд елементів.",
        xp_reward: 75,
        order: 2,
        course_id: course2.id,
      },
      {
        title: "Flexbox та Grid",
        description: "Сучасні підходи до верстки сторінок.",
        xp_reward: 150,
        order: 3,
        course_id: course2.id,
      },
    ],
  });

  // Курс 3: UI/UX Дизайн
  const course3 = await prisma.course.upsert({
    where: { id: 3 },
    update: {},
    create: {
      title: "UI/UX Дизайн: з нуля до прото",
      description:
        "Вивчи принципи дизайну інтерфейсів: кольорові схеми, типографіка, прототипування у Figma та базові UX-патерни.",
      is_published: true,
      teacher_id: teacher.id,
      category_id: categoryDesign.id,
      difficulty_id: diffSpecialist.id,
    },
  });

  await prisma.quest.createMany({
    skipDuplicates: true,
    data: [
      {
        title: "Основи теорії кольору",
        description: "Кольорові моделі, палітри та контраст.",
        xp_reward: 100,
        order: 1,
        course_id: course3.id,
      },
      {
        title: "Типографіка у дизайні",
        description: "Вибір шрифтів, розмірів та ієрархія тексту.",
        xp_reward: 100,
        order: 2,
        course_id: course3.id,
      },
      {
        title: "Прототип у Figma",
        description: "Створи перший інтерактивний прототип.",
        xp_reward: 200,
        order: 3,
        course_id: course3.id,
      },
    ],
  });

  // Курс 4: Алгоритми
  const course4 = await prisma.course.upsert({
    where: { id: 4 },
    update: {},
    create: {
      title: "Алгоритми та структури даних",
      description:
        "Серйозний курс для тих, хто хоче розуміти, як працюють програми зсередини. Сортування, пошук, дерева, графи.",
      is_published: true,
      teacher_id: teacher.id,
      category_id: categoryMath.id,
      difficulty_id: diffMaster.id,
    },
  });

  await prisma.quest.createMany({
    skipDuplicates: true,
    data: [
      {
        title: "Складність алгоритмів (Big O)",
        description: "Як оцінювати ефективність алгоритму.",
        xp_reward: 150,
        order: 1,
        course_id: course4.id,
      },
      {
        title: "Сортування",
        description: "Bubble, Merge, Quick sort — розбираємо кожен.",
        xp_reward: 200,
        order: 2,
        course_id: course4.id,
      },
      {
        title: "Дерева та графи",
        description: "Структури даних для складних задач.",
        xp_reward: 300,
        order: 3,
        course_id: course4.id,
      },
    ],
  });

  console.log("✓ Курси та квести створені");

  // 5. Досягнення
  await prisma.achievement.createMany({
    skipDuplicates: true,
    data: [
      {
        name: "Перша кров",
        description: "Виконай свій перший квест",
        icon: "⚔️",
      },
      {
        name: "Допитливий",
        description: "Запишись на перший курс",
        icon: "📚",
      },
      {
        name: "На рівні!",
        description: "Досягни 2-го рівня",
        icon: "⬆️",
      },
      {
        name: "XP Колектор",
        description: "Зароби 500 XP",
        icon: "💎",
      },
    ],
  });

  console.log("✓ Досягнення створені");
  console.log("\n🎮 База даних успішно заповнена!");
}

main()
  .catch((e) => {
    console.error("Помилка:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });
