"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

type AllowedTeacher = {
  id: number;
  email: string;
  full_name: string | null;
  notes: string | null;
  created_at: string;
};

export default function AdminWhitelistPage() {
  const router = useRouter();
  const [list, setList] = useState<AllowedTeacher[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [email, setEmail] = useState("");
  const [fullName, setFullName] = useState("");
  const [notes, setNotes] = useState("");
  const [adding, setAdding] = useState(false);
  const [addError, setAddError] = useState("");

  // Тепер просто fetch без заголовків — автентифікація через httpOnly куку
  const fetchList = async () => {
    try {
      const res = await fetch("/api/admin/whitelist");
      if (!res.ok) {
        if (res.status === 403) {
          router.push("/admin/login");
          return;
        }
        throw new Error("Не вдалось завантажити список");
      }
      const data = await res.json();
      setList(data);
    } catch (e) {
      if (e instanceof Error) setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchList(); }, []);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    setAdding(true);
    setAddError("");

    try {
      const res = await fetch("/api/admin/whitelist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, fullName, notes }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setEmail("");
      setFullName("");
      setNotes("");
      fetchList();
    } catch (err) {
      if (err instanceof Error) setAddError(err.message);
    } finally {
      setAdding(false);
    }
  };

  const handleDelete = async (emailToDelete: string) => {
    if (!confirm(`Видалити ${emailToDelete} зі списку?`)) return;
    await fetch("/api/admin/whitelist", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: emailToDelete }),
    });
    fetchList();
  };

  const handleLogout = async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/admin/login");
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      <div className="max-w-4xl mx-auto px-8 py-10 space-y-8">

        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-500">
              Адмін — Вайтліcт викладачів
            </h1>
            <p className="text-gray-500 text-sm mt-1">
              Тільки email з цього списку можуть реєструватись як викладачі
            </p>
          </div>
          <button
            onClick={handleLogout}
            className="text-sm text-gray-500 hover:text-red-400 transition-colors px-4 py-2 hover:bg-gray-800 rounded-lg"
          >
            Вийти
          </button>
        </div>

        {/* Форма додавання */}
        <div className="bg-gray-800 border border-gray-700 rounded-2xl p-6 space-y-4">
          <h2 className="font-bold text-lg">Додати email</h2>
          <form onSubmit={handleAdd} className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-gray-400 mb-1 block">Email *</label>
                <input
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  type="email"
                  required
                  placeholder="teacher@university.ua"
                  className="w-full bg-gray-900 border border-gray-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label className="text-xs text-gray-400 mb-1 block">ПІБ</label>
                <input
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  type="text"
                  placeholder="Іванченко Олег Петрович"
                  className="w-full bg-gray-900 border border-gray-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>
            <div>
              <label className="text-xs text-gray-400 mb-1 block">Нотатки (кафедра, дисципліна...)</label>
              <input
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                type="text"
                placeholder="Кафедра інформатики, курс Python"
                className="w-full bg-gray-900 border border-gray-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-blue-500"
              />
            </div>
            {addError && <p className="text-sm text-red-400">{addError}</p>}
            <button
              type="submit"
              disabled={adding}
              className="px-6 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 rounded-lg font-semibold text-sm transition-colors"
            >
              {adding ? "Додаємо..." : "+ Додати до списку"}
            </button>
          </form>
        </div>

        {/* Список */}
        <div className="space-y-3">
          <h2 className="font-bold text-lg">Дозволені викладачі ({list.length})</h2>

          {loading ? (
            <p className="text-gray-500 text-sm">Завантаження...</p>
          ) : error ? (
            <p className="text-red-400 text-sm">{error}</p>
          ) : list.length === 0 ? (
            <div className="bg-gray-800 border border-gray-700 rounded-2xl p-8 text-center text-gray-500">
              Список порожній. Додайте email викладача вище.
            </div>
          ) : (
            list.map((item) => (
              <div
                key={item.id}
                className="bg-gray-800 border border-gray-700 rounded-2xl p-4 flex items-center justify-between gap-4"
              >
                <div className="space-y-0.5">
                  <p className="font-semibold text-sm">{item.email}</p>
                  {item.full_name && <p className="text-xs text-gray-400">{item.full_name}</p>}
                  {item.notes && <p className="text-xs text-gray-600">{item.notes}</p>}
                </div>
                <div className="flex items-center gap-3 flex-shrink-0">
                  <span className="text-xs text-gray-600">
                    {new Date(item.created_at).toLocaleDateString("uk-UA")}
                  </span>
                  <button
                    onClick={() => handleDelete(item.email)}
                    className="text-xs text-red-500 hover:text-red-400 transition-colors px-2 py-1 hover:bg-red-500/10 rounded"
                  >
                    Видалити
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
