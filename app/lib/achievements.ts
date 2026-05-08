import { PrismaClient } from "@prisma/client";

type AchievementResult = {
  id: number;
  name: string;
  description: string;
  icon: string | null;
};

/**
 * Перевіряє умови досягнень і нараховує нові.
 * Повертає масив щойно отриманих досягнень (для показу тоста).
 */
export async function checkAndAwardAchievements(
  userId: number,
  prisma: PrismaClient
): Promise<AchievementResult[]> {
  // Завантажуємо дані юзера одним запитом
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: {
      achievements: { select: { achievement_id: true } },
      enrollments: { select: { id: true, total_minutes: true } },
      quests: { select: { id: true } },
      posts: { select: { id: true } },
      friendships1: { select: { id: true } },
      friendships2: { select: { id: true } },
      group_memberships: { select: { group_id: true } },
    },
  });
  if (!user) return [];

  const earnedIds = new Set(user.achievements.map((a) => a.achievement_id));
  const allAchievements = await prisma.achievement.findMany({
    where: { course_id: null }, // тільки глобальні
    orderBy: { id: "asc" },
  });

  const totalMinutes = user.enrollments.reduce((sum, e) => sum + e.total_minutes, 0);
  const friendsCount = user.friendships1.length + user.friendships2.length;

  // Умови для кожного досягнення
  const conditions: Record<string, boolean> = {
    "Перший крок":        user.enrollments.length >= 1,
    "Перша перемога":     user.quests.length >= 1,
    "Новачок":            user.level >= 2,
    "Допитливий розум":   user.enrollments.length >= 3,
    "Колекціонер знань":  user.enrollments.length >= 5,
    "Марафонець":         totalMinutes >= 60,
    "Невтомний учень":    totalMinutes >= 600, // 10 годин
    "XP Гравець":         user.xp >= 100,
    "Досвідчений":        user.xp >= 500,
    "Майстер EduSteam":   user.xp >= 1000,
    "Легенда":            user.level >= 10,
    "Знайомий":           friendsCount >= 1,
    "Соціальний метелик": friendsCount >= 5,
    "Перший пост":        user.posts.length >= 1,
    "Активний член":      user.group_memberships.length >= 1,
  };

  const newlyEarned: AchievementResult[] = [];

  for (const achievement of allAchievements) {
    if (earnedIds.has(achievement.id)) continue;
    const qualified = conditions[achievement.name];
    if (!qualified) continue;

    try {
      await prisma.userAchievement.create({
        data: { user_id: userId, achievement_id: achievement.id },
      });
      newlyEarned.push({
        id: achievement.id,
        name: achievement.name,
        description: achievement.description,
        icon: achievement.icon,
      });
    } catch {
      // Ігноруємо унікальне обмеження якщо вже є
    }
  }

  return newlyEarned;
}
