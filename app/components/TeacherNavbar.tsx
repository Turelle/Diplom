import Link from "next/link";
import TeacherLogoutButton from "./TeacherLogoutButton";

type Props = {
  userName?: string;
  teacherName?: string;
};

// Навігаційна панель для викладача
export default function TeacherNavbar({ userName, teacherName }: Props) {
  const displayName = userName || teacherName || "Викладач";
  return (
    <header className="border-b border-gray-800 bg-gray-900 px-8 py-4 flex items-center justify-between sticky top-0 z-10">
      <Link href="/teacher/home">
        <span className="text-xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-500">
          EduSteam
        </span>
      </Link>

      <nav className="flex items-center gap-6">
        <Link href="/teacher/home" className="text-sm text-gray-400 hover:text-white transition-colors">Мій кабінет</Link>
        <Link href="/teacher/courses" className="text-sm text-gray-400 hover:text-white transition-colors">Мої курси</Link>
        <Link href="/courses" className="text-sm text-gray-400 hover:text-white transition-colors">Каталог</Link>
        <Link href="/community" className="text-sm text-gray-400 hover:text-white transition-colors">Спільнота</Link>
        <Link href="/chat" className="text-sm text-gray-400 hover:text-white transition-colors">Чати</Link>
        <Link href="/teacher/profile" className="text-sm text-gray-400 hover:text-white transition-colors">Профіль</Link>
        <Link href="/settings" className="text-sm text-gray-400 hover:text-white transition-colors">Налаштування</Link>
      </nav>

      <div className="flex items-center gap-3">
        <span className="text-sm text-gray-400">{displayName}</span>
        <TeacherLogoutButton />
      </div>
    </header>
  );
}
