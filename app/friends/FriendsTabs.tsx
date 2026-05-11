"use client";

import { useState, useEffect, useCallback } from "react";

type Friend = {
  id: number;
  first_name: string;
  last_name: string;
  level: number;
  xp: number;
  profile?: { avatar_url: string | null } | null;
};

type FriendRequest = {
  id: number;
  sender: { id: number; first_name: string; last_name: string; level: number };
};

type SearchUser = Friend & { status?: "none" | "pending" | "friend" };

type Achievement = { id: number; name: string; description: string; icon: string | null };

function dispatchAchievements(achievements: Achievement[]) {
  achievements.forEach((a) => {
    window.dispatchEvent(new CustomEvent("achievement-earned", { detail: a }));
  });
}

function dispatchFriendToast(name: string) {
  window.dispatchEvent(new CustomEvent("friend-added", { detail: { name } }));
}

export default function FriendsTabs() {
  const [tab, setTab] = useState<"friends" | "requests" | "search">("friends");

  const [friends, setFriends] = useState<Friend[]>([]);
  const [requests, setRequests] = useState<FriendRequest[]>([]);
  const [loading, setLoading] = useState(true);

  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<SearchUser[]>([]);
  const [searching, setSearching] = useState(false);
  const [sentRequests, setSentRequests] = useState<Set<number>>(new Set());

  const [removingId, setRemovingId] = useState<number | null>(null); // id для підтвердження
  const [deleting, setDeleting] = useState(false);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/friends");
      if (res.ok) {
        const data = await res.json();
        setFriends(data.friends);
        setRequests(data.pendingRequests);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const handleRemoveFriend = async (friendId: number) => {
    setDeleting(true);
    try {
      const res = await fetch(`/api/friends?friend_id=${friendId}`, { method: "DELETE" });
      if (res.ok) {
        setFriends((prev) => prev.filter((f) => f.id !== friendId));
        setRemovingId(null);
      }
    } finally {
      setDeleting(false);
    }
  };

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim().length < 2) return;
    setSearching(true);
    try {
      const res = await fetch(`/api/users/search?q=${encodeURIComponent(searchQuery)}`);
      if (res.ok) {
        const data = await res.json();
        setSearchResults(data);
      }
    } finally {
      setSearching(false);
    }
  };

  const handleSendRequest = async (userId: number) => {
    setSentRequests((prev) => new Set([...prev, userId]));
    try {
      const res = await fetch("/api/friends/request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ receiver_id: userId }),
      });
      const data = await res.json();
      if (!res.ok) {
        setSentRequests((prev) => { const s = new Set(prev); s.delete(userId); return s; });
        // Показуємо помилку inline
        setSearchResults((prev) =>
          prev.map((u) => u.id === userId ? { ...u, _error: data.error } : u) as SearchUser[]
        );
      }
    } catch {
      setSentRequests((prev) => { const s = new Set(prev); s.delete(userId); return s; });
    }
  };

  const handleProcessRequest = async (requestId: number, action: "ACCEPT" | "REJECT") => {
    try {
      const res = await fetch("/api/friends/request", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ request_id: requestId, action }),
      });
      const data = await res.json();
      if (res.ok) {
        if (action === "ACCEPT" && data.sender) {
          // Тост "новий друг"
          dispatchFriendToast(`${data.sender.first_name} ${data.sender.last_name}`);
          // Ачівки
          if (data.earned_achievements?.length > 0) {
            dispatchAchievements(data.earned_achievements);
          }
        }
        fetchData();
      }
    } catch {}
  };

  const friendIds = new Set(friends.map((f) => f.id));

  return (
    <div className="space-y-6">
      {/* Tabs */}
      <div className="flex gap-4 border-b border-gray-700 pb-2">
        {(["friends", "requests", "search"] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`pb-2 border-b-2 font-medium transition-colors flex items-center gap-2 ${
              tab === t ? "border-blue-500 text-blue-400" : "border-transparent text-gray-500 hover:text-gray-300"
            }`}
          >
            {t === "friends" && "Мої друзі"}
            {t === "requests" && (
              <>
                Заявки
                {requests.length > 0 && (
                  <span className="bg-red-500 text-white text-[10px] px-2 py-0.5 rounded-full">
                    {requests.length}
                  </span>
                )}
              </>
            )}
            {t === "search" && "Знайти друзів"}
          </button>
        ))}
      </div>

      {loading && tab !== "search" ? (
        <div className="text-center py-10 text-gray-500">Завантаження...</div>
      ) : (
        <>
          {/* === Список друзів === */}
          {tab === "friends" && (
            <div className="space-y-3">
              {friends.length === 0 ? (
                <div className="text-center py-10 text-gray-500">
                  У вас поки немає друзів.{" "}
                  <button onClick={() => setTab("search")} className="text-blue-400 hover:underline">
                    Знайдіть когось!
                  </button>
                </div>
              ) : (
                friends.map((f) => (
                  <div key={f.id} className="bg-gray-900 border border-gray-700 rounded-2xl p-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <a href={`/profile/${f.id}`} className="w-11 h-11 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-sm font-bold hover:ring-2 hover:ring-blue-400 transition-all overflow-hidden flex-shrink-0">
                        {(f as any).profile?.avatar_url ? (
                          <img src={(f as any).profile.avatar_url} alt="" className="w-full h-full object-cover" />
                        ) : (
                          <>{f.first_name[0]}{f.last_name[0]}</>
                        )}
                      </a>
                      <div>
                        <a href={`/profile/${f.id}`} className="font-semibold hover:text-blue-400 transition-colors">{f.first_name} {f.last_name}</a>
                        <p className="text-xs text-gray-500">LVL {f.level} · {f.xp} XP</p>
                      </div>
                    </div>

                    {removingId === f.id ? (
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-gray-400">Видалити з друзів?</span>
                        <button
                          onClick={() => handleRemoveFriend(f.id)}
                          disabled={deleting}
                          className="px-3 py-1.5 bg-red-600 hover:bg-red-700 disabled:bg-gray-600 rounded-lg text-xs font-semibold transition-colors"
                        >
                          {deleting ? "..." : "Так"}
                        </button>
                        <button
                          onClick={() => setRemovingId(null)}
                          className="px-3 py-1.5 bg-gray-700 hover:bg-gray-600 rounded-lg text-xs font-semibold transition-colors"
                        >
                          Ні
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => setRemovingId(f.id)}
                        className="text-xs text-gray-600 hover:text-red-400 transition-colors px-3 py-1.5 rounded-lg hover:bg-red-400/10 border border-transparent hover:border-red-400/20"
                      >
                        Видалити
                      </button>
                    )}
                  </div>
                ))
              )}
            </div>
          )}

          {/* === Вхідні заявки === */}
          {tab === "requests" && (
            <div className="space-y-3">
              {requests.length === 0 ? (
                <div className="text-center py-10 text-gray-500">Немає вхідних заявок.</div>
              ) : (
                requests.map((r) => (
                  <div key={r.id} className="bg-gray-900 border border-gray-700 rounded-2xl p-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-11 h-11 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-sm font-bold">
                        {r.sender.first_name[0]}{r.sender.last_name[0]}
                      </div>
                      <div>
                        <p className="font-semibold">{r.sender.first_name} {r.sender.last_name}</p>
                        <p className="text-xs text-gray-500">LVL {r.sender.level}</p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleProcessRequest(r.id, "ACCEPT")}
                        className="px-4 py-1.5 bg-green-600 hover:bg-green-700 rounded-lg text-sm font-semibold transition-colors"
                      >
                        Прийняти
                      </button>
                      <button
                        onClick={() => handleProcessRequest(r.id, "REJECT")}
                        className="px-4 py-1.5 bg-gray-700 hover:bg-gray-600 rounded-lg text-sm font-semibold transition-colors"
                      >
                        Відхилити
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* === Пошук === */}
          {tab === "search" && (
            <div className="space-y-5">
              <form onSubmit={handleSearch} className="flex gap-2">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Введіть ім'я або прізвище..."
                  className="flex-1 bg-gray-900 border border-gray-700 rounded-lg px-4 py-3 text-sm focus:border-blue-500 focus:outline-none transition-colors"
                />
                <button
                  type="submit"
                  disabled={searching || searchQuery.length < 2}
                  className="px-6 py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-700 disabled:text-gray-500 rounded-lg font-semibold transition-colors"
                >
                  {searching ? "Пошук..." : "Знайти"}
                </button>
              </form>

              <div className="space-y-3">
                {searchResults.map((u) => {
                  const isFriend = friendIds.has(u.id);
                  const isPending = sentRequests.has(u.id);
                  return (
                    <div
                      key={u.id}
                      className="bg-gray-900 border border-gray-700 rounded-2xl p-4 flex items-center justify-between"
                    >
                      <div className="flex items-center gap-3">
                        <a href={`/profile/${u.id}`} className="w-11 h-11 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-sm font-bold overflow-hidden hover:ring-2 hover:ring-blue-400 transition-all flex-shrink-0">
                          {u.profile?.avatar_url ? (
                            <img src={u.profile.avatar_url} alt="" className="w-full h-full object-cover" />
                          ) : (
                            <>{u.first_name[0]}{u.last_name[0]}</>
                          )}
                        </a>
                        <div>
                          <a href={`/profile/${u.id}`} className="font-semibold hover:text-blue-400 transition-colors">{u.first_name} {u.last_name}</a>
                          <p className="text-xs text-gray-500">LVL {u.level} · {u.xp} XP</p>
                        </div>
                      </div>

                      {isFriend ? (
                        <span className="text-xs text-green-400 bg-green-400/10 border border-green-400/20 px-3 py-1.5 rounded-lg">
                          ✓ Вже друг
                        </span>
                      ) : isPending ? (
                        <span className="text-xs text-blue-400 bg-blue-400/10 border border-blue-400/20 px-3 py-1.5 rounded-lg">
                          ✓ Заявку надіслано
                        </span>
                      ) : (
                        <button
                          onClick={() => handleSendRequest(u.id)}
                          className="px-4 py-1.5 bg-blue-600 hover:bg-blue-700 rounded-lg text-sm font-semibold transition-colors flex items-center gap-1.5"
                        >
                          <span>+</span> Додати в друзі
                        </button>
                      )}
                    </div>
                  );
                })}

                {searchResults.length === 0 && searchQuery.length > 0 && !searching && (
                  <p className="text-center text-gray-500 py-6">Нікого не знайдено</p>
                )}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
