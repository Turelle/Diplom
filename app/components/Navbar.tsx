import Link from "next/link";
import LogoutButton from "../dashboard/LogoutButton";

type NavbarProps = {
  userName: string;
};

// Загальна навігаційна панель для всіх сторінок після входу
export default function Navbar({ userName }: NavbarProps) {
  return (
    <header className="border-b border-gray-800 bg-gray-900 px-8 py-4 flex items-center justify-between sticky top-0 z-10">
      {/* Логотип */}
      <Link href="/home">
        <span className="text-xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-500">
          EduSteam
        </span>
      </Link>

      {/* Навігаційні посилання */}
      <nav className="flex items-center gap-6">
        <Link
          href="/home"
          className="text-sm text-gray-400 hover:text-white transition-colors"
        >
          Головна
        </Link>
        <Link
          href="/courses"
          className="text-sm text-gray-400 hover:text-white transition-colors"
        >
          Курси
        </Link>
        <Link
          href="/community"
          className="text-sm text-gray-400 hover:text-white transition-colors"
        >
          Спільнота
        </Link>
        <Link
          href="/chat"
          className="text-sm text-gray-400 hover:text-white transition-colors"
        >
          Чати
        </Link>
        <Link
          href="/friends"
          className="text-sm text-gray-400 hover:text-white transition-colors"
        >
          Друзі
        </Link>
        <Link
          href="/dashboard"
          className="text-sm text-gray-400 hover:text-white transition-colors"
        >
          Профіль
        </Link>
      </nav>

      {/* Юзер + налаштування + кнопка виходу */}
      <div className="flex items-center gap-3">
        <span className="text-sm text-gray-400">{userName}</span>
        {/* Іконка налаштувань */}
        <Link
          href="/settings"
          className="text-gray-500 hover:text-white transition-colors p-1.5 hover:bg-gray-800 rounded-lg"
          title="Налаштування"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="3"/>
            <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>
          </svg>
        </Link>
        <LogoutButton />
      </div>
    </header>
  );
}
