"use client";

import { useState, useEffect } from "react";
import Link from "next/link";

type Section = "appearance" | "language" | "notifications" | "security" | "accessibility" | "support";

const SECTIONS: { id: Section; label: string; icon: string }[] = [
  { id: "appearance", label: "Зовнішній вигляд", icon: "🎨" },
  { id: "language", label: "Мова", icon: "🌐" },
  { id: "notifications", label: "Сповіщення", icon: "🔔" },
  { id: "security", label: "Безпека", icon: "🔒" },
  { id: "accessibility", label: "Доступність", icon: "♿" },
  { id: "support", label: "Підтримка", icon: "💬" },
];

type Props = {
  userName?: string;
  backHref?: string;
};

export default function SettingsClient({ userName = "Користувач", backHref = "/home" }: Props) {
  const [activeSection, setActiveSection] = useState<Section>("appearance");
  const [isDark, setIsDark] = useState(true);

  useEffect(() => {
    const stored = localStorage.getItem("theme");
    setIsDark(stored !== "light");
  }, []);

  const applyTheme = (dark: boolean) => {
    setIsDark(dark);
    if (dark) {
      document.documentElement.classList.remove("light");
      localStorage.setItem("theme", "dark");
    } else {
      document.documentElement.classList.add("light");
      localStorage.setItem("theme", "light");
    }
  };

  const renderContent = () => {
    switch (activeSection) {
      case "appearance":
        return (
          <div className="space-y-6">
            <h2 className="text-xl font-bold" style={{ color: "var(--text-primary)" }}>Зовнішній вигляд</h2>

            {/* Toggle */}
            <div className="flex items-center justify-between p-4 rounded-xl border" style={{ background: "var(--bg-tertiary)", borderColor: "var(--border-color)" }}>
              <div>
                <p className="font-semibold" style={{ color: "var(--text-primary)" }}>Тема інтерфейсу</p>
                <p className="text-sm mt-0.5" style={{ color: "var(--text-secondary)" }}>
                  {isDark ? "Зараз активна: Темна тема 🌙" : "Зараз активна: Світла тема ☀️"}
                </p>
              </div>
              <button
                onClick={() => applyTheme(!isDark)}
                className={`relative w-14 h-7 rounded-full transition-colors duration-300 focus:outline-none ${isDark ? "bg-blue-600" : "bg-blue-400"}`}
              >
                <span className={`absolute top-0.5 left-0.5 w-6 h-6 bg-white rounded-full shadow transition-transform duration-300 flex items-center justify-center text-sm ${isDark ? "translate-x-7" : "translate-x-0"}`}>
                  {isDark ? "🌙" : "☀️"}
                </span>
              </button>
            </div>

            {/* Theme cards */}
            <div className="grid grid-cols-2 gap-4">
              {/* Dark */}
              <div
                onClick={() => applyTheme(true)}
                className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${isDark ? "border-blue-500" : "border-gray-700 hover:border-gray-500"}`}
                style={{ background: "#1f2937" }}
              >
                <div className="w-full h-16 rounded mb-3 overflow-hidden" style={{ background: "#111827" }}>
                  <div className="h-4 w-full" style={{ background: "#1f2937", borderBottom: "1px solid #374151" }} />
                  <div className="p-2 space-y-1">
                    <div className="h-2 w-3/4 rounded" style={{ background: "#374151" }} />
                    <div className="h-2 w-1/2 rounded" style={{ background: "#374151" }} />
                  </div>
                </div>
                <p className="text-sm font-semibold text-center text-white">🌙 Темна</p>
              </div>
              {/* Light */}
              <div
                onClick={() => applyTheme(false)}
                className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${!isDark ? "border-blue-500" : "border-slate-300 hover:border-slate-400"}`}
                style={{ background: "#f0f4f8" }}
              >
                <div className="w-full h-16 rounded mb-3 overflow-hidden" style={{ background: "#ffffff" }}>
                  <div className="h-4 w-full" style={{ background: "#f8fafc", borderBottom: "1px solid #e2e8f0" }} />
                  <div className="p-2 space-y-1">
                    <div className="h-2 w-3/4 rounded" style={{ background: "#e2e8f0" }} />
                    <div className="h-2 w-1/2 rounded" style={{ background: "#e2e8f0" }} />
                  </div>
                </div>
                <p className="text-sm font-semibold text-center" style={{ color: "#0f172a" }}>☀️ Світла</p>
              </div>
            </div>
          </div>
        );

      case "language":
        return (
          <div className="space-y-4">
            <h2 className="text-xl font-bold" style={{ color: "var(--text-primary)" }}>Мова</h2>
            <div className="p-8 rounded-xl border text-center space-y-3" style={{ background: "var(--bg-tertiary)", borderColor: "var(--border-color)" }}>
              <p className="text-4xl">🌐</p>
              <p style={{ color: "var(--text-secondary)" }}>Функція зміни мови у розробці</p>
              <p className="text-sm" style={{ color: "var(--text-muted)" }}>Наразі доступна мова: Українська</p>
            </div>
          </div>
        );

      case "notifications":
        return (
          <div className="space-y-4">
            <h2 className="text-xl font-bold" style={{ color: "var(--text-primary)" }}>Сповіщення</h2>
            <div className="p-8 rounded-xl border text-center space-y-3" style={{ background: "var(--bg-tertiary)", borderColor: "var(--border-color)" }}>
              <p className="text-4xl">🔔</p>
              <p style={{ color: "var(--text-secondary)" }}>Налаштування сповіщень у розробці</p>
              <p className="text-sm" style={{ color: "var(--text-muted)" }}>Незабаром: email та push-сповіщення</p>
            </div>
          </div>
        );

      case "security":
        return (
          <div className="space-y-4">
            <h2 className="text-xl font-bold" style={{ color: "var(--text-primary)" }}>Безпека</h2>
            <div className="p-8 rounded-xl border text-center space-y-3" style={{ background: "var(--bg-tertiary)", borderColor: "var(--border-color)" }}>
              <p className="text-4xl">🔒</p>
              <p style={{ color: "var(--text-secondary)" }}>Налаштування безпеки у розробці</p>
              <p className="text-sm" style={{ color: "var(--text-muted)" }}>Незабаром: зміна пароля, 2FA</p>
            </div>
          </div>
        );

      case "accessibility":
        return (
          <div className="space-y-4">
            <h2 className="text-xl font-bold" style={{ color: "var(--text-primary)" }}>Доступність</h2>
            <div className="p-8 rounded-xl border text-center space-y-3" style={{ background: "var(--bg-tertiary)", borderColor: "var(--border-color)" }}>
              <p className="text-4xl">♿</p>
              <p style={{ color: "var(--text-secondary)" }}>Налаштування доступності у розробці</p>
              <p className="text-sm" style={{ color: "var(--text-muted)" }}>Незабаром: розмір шрифту, контрастність</p>
            </div>
          </div>
        );

      case "support":
        return (
          <div className="space-y-4">
            <h2 className="text-xl font-bold" style={{ color: "var(--text-primary)" }}>Підтримка</h2>
            <div className="p-8 rounded-xl border text-center space-y-3" style={{ background: "var(--bg-tertiary)", borderColor: "var(--border-color)" }}>
              <p className="text-4xl">💬</p>
              <p style={{ color: "var(--text-secondary)" }}>Служба підтримки у розробці</p>
              <p className="text-sm" style={{ color: "var(--text-muted)" }}>Для зв'язку: support@edusteam.ua</p>
            </div>
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen" style={{ background: "var(--bg-primary)" }}>
      {/* Navbar */}
      <header className="sticky top-0 z-10 border-b px-8 py-4 flex items-center justify-between" style={{ background: "var(--navbar-bg)", borderColor: "var(--border-color)" }}>
        <Link href={backHref}>
          <span className="text-xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-500">
            EduSteam
          </span>
        </Link>
        <nav className="flex items-center gap-6">
          {[
            { href: "/home", label: "Головна" },
            { href: "/courses", label: "Курси" },
            { href: "/community", label: "Спільнота" },
            { href: "/friends", label: "Друзі" },
            { href: "/dashboard", label: "Профіль" },
          ].map((link) => (
            <Link key={link.href} href={link.href} className="text-sm transition-colors" style={{ color: "var(--text-secondary)" }}>
              {link.label}
            </Link>
          ))}
        </nav>
        <span className="text-sm font-semibold" style={{ color: "var(--text-secondary)" }}>{userName}</span>
      </header>

      <div className="max-w-4xl mx-auto px-8 py-10 flex gap-8">
        {/* Бічне меню */}
        <aside className="w-56 flex-shrink-0">
          <h1 className="text-lg font-bold mb-4" style={{ color: "var(--text-secondary)" }}>Налаштування</h1>
          <nav className="space-y-1">
            {SECTIONS.map((s) => (
              <button
                key={s.id}
                onClick={() => setActiveSection(s.id)}
                className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all text-left"
                style={{
                  background: activeSection === s.id ? "var(--accent-blue)" : "transparent",
                  color: activeSection === s.id ? "#ffffff" : "var(--text-secondary)",
                }}
              >
                <span>{s.icon}</span>
                {s.label}
              </button>
            ))}
          </nav>
        </aside>

        {/* Контент */}
        <main className="flex-1 rounded-2xl border p-8 min-h-[400px]" style={{ background: "var(--bg-secondary)", borderColor: "var(--border-color)" }}>
          {renderContent()}
        </main>
      </div>
    </div>
  );
}
