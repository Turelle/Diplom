"use client";

export default function TeacherLogoutButton() {
  const handleLogout = async () => {
    try {
      await fetch("/api/teacher/auth/logout", { method: "POST" });
    } catch {
      // ignore
    }
    window.location.href = "/teacher/login";
  };

  return (
    <button
      onClick={handleLogout}
      className="text-sm text-gray-500 hover:text-red-400 transition-colors px-3 py-1.5 hover:bg-gray-800 rounded-lg"
    >
      Вийти
    </button>
  );
}
