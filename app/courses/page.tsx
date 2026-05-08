import { redirect } from "next/navigation";
import { getAnySession } from "@/app/lib/session";
import { prisma } from "@/app/lib/prisma";
import Navbar from "@/app/components/Navbar";
import TeacherNavbar from "@/app/components/TeacherNavbar";
import Link from "next/link";

function getDifficultyStyle(level: string) {
  switch (level) {
    case "Новачок": return "text-green-400 bg-green-400/10 border border-green-400/30";
    case "Спеціаліст": return "text-blue-400 bg-blue-400/10 border border-blue-400/30";
    case "Майстер": return "text-red-400 bg-red-400/10 border border-red-400/30";
    default: return "text-gray-400 bg-gray-400/10 border border-gray-400/30";
  }
}

type Props = {
  searchParams: Promise<{ category?: string; difficulty?: string; tab?: string }>;
};

export default async function CoursesPage({ searchParams }: Props) {
  const session = await getAnySession();
  if (!session) redirect("/login");

  const params = await searchParams;
  const categoryId = params.category ? parseInt(params.category) : undefined;
  const difficultyId = params.difficulty ? parseInt(params.difficulty) : undefined;
  const tab = params.tab === "my" ? "my" : "all";

  const [categories, difficulties] = await Promise.all([
    prisma.category.findMany({ orderBy: { name: "asc" } }),
    prisma.difficulty.findMany({ orderBy: { id: "asc" } }),
  ]);

  // Всі опубліковані курси (з фільтрацією)
  const allCourses = await prisma.course.findMany({
    where: {
      is_published: true,
      ...(categoryId ? { category_id: categoryId } : {}),
      ...(difficultyId ? { difficulty_id: difficultyId } : {}),
    },
    include: { teacher: true, category: true, difficulty: true, quests: true },
    orderBy: { created_at: "desc" },
  });

  // Дані для навбару та специфічна логіка для кожної ролі
  let userName = "Користувач";
  let enrolledCourseIds = new Set<number>();
  let myCourses: typeof allCourses = [];
  let teacherCourseIds = new Set<number>(); // Курси, якими керує викладач

  if (session.role === "student") {
    const user = await prisma.user.findUnique({
      where: { id: session.id },
      select: { first_name: true, last_name: true },
    });
    if (!user) redirect("/login");
    userName = `${user.first_name} ${user.last_name}`;

    const userEnrollments = await prisma.enrollment.findMany({
      where: { user_id: session.id },
      include: {
        course: { include: { teacher: true, category: true, difficulty: true, quests: true } },
      },
    });
    enrolledCourseIds = new Set(userEnrollments.map((e) => e.course_id));
    myCourses = userEnrollments.map((e) => e.course);

  } else {
    // Викладач
    const teacher = await prisma.teacher.findUnique({
      where: { id: session.id },
      select: { first_name: true, last_name: true },
    });
    if (!teacher) redirect("/teacher/login");
    userName = `${teacher.first_name} ${teacher.last_name}`;

    // "Мої курси" для викладача = курси які він створив
    const teacherCreatedCourses = await prisma.course.findMany({
      where: { teacher_id: session.id },
      include: { teacher: true, category: true, difficulty: true, quests: true },
    });
    teacherCourseIds = new Set(teacherCreatedCourses.map((c) => c.id));
    myCourses = teacherCreatedCourses;
  }

  const displayCourses = tab === "my" ? myCourses : allCourses;
  const isTeacher = session.role === "teacher";

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      {isTeacher
        ? <TeacherNavbar userName={userName} />
        : <Navbar userName={userName} />}

      <div className="max-w-6xl mx-auto px-8 py-10 space-y-8">
        <div>
          <h2 className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-500">
            Курси
          </h2>
          <p className="text-gray-400 mt-2">
            {isTeacher ? "Перегляньте курси платформи або керуйте своїми курсами" : "Обери свою місію та починай прокачуватись"}
          </p>
        </div>

        {/* Вкладки */}
        <div className="flex gap-1 bg-gray-800 border border-gray-700 rounded-xl p-1 w-fit">
          <Link
            href="/courses"
            className={`px-5 py-2 rounded-lg text-sm font-semibold transition-colors ${
              tab === "all" ? "bg-blue-600 text-white" : "text-gray-400 hover:text-white"
            }`}
          >
            Каталог курсів
          </Link>
          <Link
            href="/courses?tab=my"
            className={`px-5 py-2 rounded-lg text-sm font-semibold transition-colors ${
              tab === "my" ? "bg-blue-600 text-white" : "text-gray-400 hover:text-white"
            }`}
          >
            {isTeacher ? `Мої курси (${myCourses.length})` : `Розпочаті (${myCourses.length})`}
          </Link>
        </div>

        {/* Фільтри (тільки для вкладки Каталог) */}
        {tab === "all" && (
          <div className="flex flex-wrap gap-3">
            <Link href="/courses" className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors border ${!categoryId && !difficultyId ? "bg-blue-600 border-blue-600 text-white" : "bg-gray-800 border-gray-700 text-gray-400 hover:text-white hover:border-gray-600"}`}>
              Усі курси
            </Link>
            {categories.map((cat) => (
              <Link key={cat.id} href={`/courses?category=${cat.id}${difficultyId ? `&difficulty=${difficultyId}` : ""}`}
                className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors border ${categoryId === cat.id ? "bg-blue-600 border-blue-600 text-white" : "bg-gray-800 border-gray-700 text-gray-400 hover:text-white hover:border-gray-600"}`}>
                {cat.name}
              </Link>
            ))}
            <div className="w-px bg-gray-700 mx-1" />
            {difficulties.map((diff) => (
              <Link key={diff.id} href={`/courses?difficulty=${diff.id}${categoryId ? `&category=${categoryId}` : ""}`}
                className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors border ${difficultyId === diff.id ? "bg-purple-600 border-purple-600 text-white" : "bg-gray-800 border-gray-700 text-gray-400 hover:text-white hover:border-gray-600"}`}>
                {diff.level}
              </Link>
            ))}
          </div>
        )}

        {/* Сітка курсів */}
        {displayCourses.length === 0 ? (
          <div className="text-center py-20 text-gray-500">
            <p className="text-4xl mb-4">{tab === "my" ? (isTeacher ? "📝" : "📚") : "🔍"}</p>
            <p className="text-lg">
              {tab === "my"
                ? isTeacher ? "Ви ще не створили жодного курсу" : "Ти ще не записаний на жоден курс"
                : "Курсів за цим фільтром не знайдено"}
            </p>
            {tab === "my" && isTeacher ? (
              <Link href="/teacher/home" className="text-blue-400 hover:underline mt-2 inline-block">
                Перейти до панелі викладача
              </Link>
            ) : tab === "my" ? (
              <Link href="/courses" className="text-blue-400 hover:underline mt-2 inline-block">
                Переглянути каталог курсів
              </Link>
            ) : (
              <Link href="/courses" className="text-blue-400 hover:underline mt-2 inline-block">
                Скинути фільтри
              </Link>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {displayCourses.map((course) => {
              const isEnrolled = enrolledCourseIds.has(course.id);
              const isOwnCourse = teacherCourseIds.has(course.id);
              const totalXp = course.quests.reduce((sum, q) => sum + q.xp_reward, 0);

              return (
                <div key={course.id} className="bg-gray-800 rounded-2xl border border-gray-700 p-6 flex flex-col gap-4 hover:border-gray-600 transition-colors">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-semibold px-2 py-1 rounded-full bg-gray-700 text-gray-300">
                      {course.category.name}
                    </span>
                    <span className={`text-xs font-semibold px-2 py-1 rounded-full ${getDifficultyStyle(course.difficulty.level)}`}>
                      {course.difficulty.level}
                    </span>
                    {isEnrolled && !isTeacher && (
                      <span className="text-xs font-semibold px-2 py-1 rounded-full text-green-400 bg-green-400/10 border border-green-400/30 ml-auto">
                        ✓ Розпочато
                      </span>
                    )}
                    {isOwnCourse && (
                      <span className="text-xs font-semibold px-2 py-1 rounded-full text-yellow-400 bg-yellow-400/10 border border-yellow-400/30 ml-auto">
                        ✏️ Мій курс
                      </span>
                    )}
                  </div>

                  <div className="flex-1">
                    <h3 className="font-bold text-lg leading-snug">{course.title}</h3>
                    <p className="text-gray-400 text-sm mt-2 leading-relaxed line-clamp-3">{course.description}</p>
                  </div>

                  <div className="space-y-2">
                    <p className="text-xs text-gray-500">
                      👨‍🏫 {course.teacher.first_name} {course.teacher.last_name}
                    </p>
                    <div className="flex items-center gap-4 text-xs text-gray-500">
                      <span>⚔️ {course.quests.length} квестів</span>
                      <span>💎 {totalXp} XP</span>
                    </div>
                  </div>

                  {/* Кнопки: для викладача — різні залежно від того, його курс чи ні */}
                  {isTeacher ? (
                    isOwnCourse ? (
                      <Link href={`/teacher/courses/${course.id}`}
                        className="w-full py-2.5 px-4 bg-yellow-600 hover:bg-yellow-700 rounded-lg font-semibold text-sm text-center transition-colors">
                        Керувати курсом
                      </Link>
                    ) : (
                      <Link href={`/courses/${course.id}`}
                        className="w-full py-2.5 px-4 bg-gray-700 hover:bg-gray-600 rounded-lg font-semibold text-sm text-center transition-colors">
                        Переглянути
                      </Link>
                    )
                  ) : (
                    <Link href={`/courses/${course.id}`}
                      className="w-full py-2.5 px-4 bg-blue-600 hover:bg-blue-700 rounded-lg font-semibold text-sm text-center transition-colors">
                      {isEnrolled ? "Продовжити" : "Переглянути курс"}
                    </Link>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
