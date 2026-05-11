"use client";

import { useState, useEffect, useRef, useCallback } from "react";

type Friend = {
  id: number;
  first_name: string;
  last_name: string;
  level: number;
  profile?: { avatar_url: string | null } | null;
};

type Contact = {
  friend: Friend;
  lastMessage: { content: string; created_at: string; sender_id: number } | null;
  unreadCount: number;
};

type Message = {
  id: number;
  content: string;
  created_at: string;
  sender_id: number;
  receiver_id: number;
};

function formatTime(date: string) {
  return new Date(date).toLocaleTimeString("uk-UA", { hour: "2-digit", minute: "2-digit" });
}

export default function ChatClient({ myId }: { myId: number }) {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [selectedFriend, setSelectedFriend] = useState<Friend | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMsg, setNewMsg] = useState("");
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const fetchContacts = useCallback(async () => {
    const res = await fetch("/api/chat");
    if (res.ok) setContacts(await res.json());
  }, []);

  const fetchMessages = useCallback(async (friendId: number) => {
    const res = await fetch(`/api/chat/${friendId}`);
    if (res.ok) setMessages(await res.json());
  }, []);

  useEffect(() => {
    fetchContacts();
  }, [fetchContacts]);

  // Polling повідомлень кожні 3 секунди
  useEffect(() => {
    if (!selectedFriend) return;
    fetchMessages(selectedFriend.id);
    const interval = setInterval(() => fetchMessages(selectedFriend.id), 3000);
    return () => clearInterval(interval);
  }, [selectedFriend, fetchMessages]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSelectFriend = (contact: Contact) => {
    setSelectedFriend(contact.friend);
    setMessages([]);
    // Скидаємо лічильник непрочитаних локально
    setContacts((prev) =>
      prev.map((c) => c.friend.id === contact.friend.id ? { ...c, unreadCount: 0 } : c)
    );
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFriend || !newMsg.trim()) return;
    setSending(true);
    try {
      const res = await fetch(`/api/chat/${selectedFriend.id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: newMsg }),
      });
      if (res.ok) {
        const msg: Message = await res.json();
        setMessages((prev) => [...prev, msg]);
        setNewMsg("");
        // Оновлюємо останнє повідомлення у списку контактів
        setContacts((prev) =>
          prev.map((c) =>
            c.friend.id === selectedFriend.id
              ? { ...c, lastMessage: { content: newMsg, created_at: msg.created_at, sender_id: myId } }
              : c
          )
        );
      }
    } finally {
      setSending(false);
    }
  };

  const totalUnread = contacts.reduce((sum, c) => sum + c.unreadCount, 0);

  return (
    <div className="flex h-[calc(100vh-4rem)] bg-gray-900 rounded-2xl border border-gray-700 overflow-hidden">

      {/* Ліва панель: список контактів */}
      <div className="w-80 flex-shrink-0 border-r border-gray-700 flex flex-col">
        <div className="p-4 border-b border-gray-700">
          <h3 className="font-bold text-lg">
            Повідомлення
            {totalUnread > 0 && (
              <span className="ml-2 bg-blue-600 text-white text-xs px-2 py-0.5 rounded-full">{totalUnread}</span>
            )}
          </h3>
        </div>

        <div className="flex-1 overflow-y-auto">
          {contacts.length === 0 ? (
            <div className="p-6 text-center text-gray-600 text-sm">
              <p className="text-3xl mb-2">👥</p>
              <p>Додайте друзів щоб почати чат</p>
            </div>
          ) : (
            contacts.map((c) => (
              <button
                key={c.friend.id}
                onClick={() => handleSelectFriend(c)}
                className={`w-full px-4 py-3 flex items-center gap-3 hover:bg-gray-800 transition-colors text-left ${
                  selectedFriend?.id === c.friend.id ? "bg-gray-800 border-l-2 border-blue-500" : ""
                }`}
              >
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-sm font-bold flex-shrink-0 overflow-hidden">
                  {c.friend.profile?.avatar_url ? (
                    <img src={c.friend.profile.avatar_url} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-white">{c.friend.first_name[0]}{c.friend.last_name[0]}</span>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <p className="font-semibold text-sm truncate">{c.friend.first_name} {c.friend.last_name}</p>
                    {c.unreadCount > 0 && (
                      <span className="bg-blue-600 text-white text-[10px] px-1.5 py-0.5 rounded-full flex-shrink-0">
                        {c.unreadCount}
                      </span>
                    )}
                  </div>
                  {c.lastMessage ? (
                    <p className="text-xs text-gray-500 truncate">
                      {c.lastMessage.sender_id === myId ? "Ви: " : ""}{c.lastMessage.content}
                    </p>
                  ) : (
                    <p className="text-xs text-gray-600">Немає повідомлень</p>
                  )}
                </div>
              </button>
            ))
          )}
        </div>
      </div>

      {/* Права панель: переписка */}
      {selectedFriend ? (
        <div className="flex-1 flex flex-col min-w-0">
          {/* Шапка чату */}
          <div className="px-6 py-4 border-b border-gray-700 flex items-center gap-3">
            <a href={`/profile/${selectedFriend.id}`} className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-sm font-bold hover:ring-2 hover:ring-blue-400 transition-all overflow-hidden">
              {selectedFriend.profile?.avatar_url ? (
                <img src={selectedFriend.profile.avatar_url} alt="" className="w-full h-full object-cover" />
              ) : (
                <span className="text-white">{selectedFriend.first_name[0]}{selectedFriend.last_name[0]}</span>
              )}
            </a>
            <div>
              <a href={`/profile/${selectedFriend.id}`} className="font-semibold hover:text-blue-400 transition-colors">
                {selectedFriend.first_name} {selectedFriend.last_name}
              </a>
              <p className="text-xs text-gray-500">LVL {selectedFriend.level}</p>
            </div>
          </div>

          {/* Повідомлення */}
          <div className="flex-1 overflow-y-auto p-6 space-y-3">
            {messages.length === 0 && (
              <div className="text-center text-gray-600 text-sm py-10">
                <p className="text-3xl mb-2">👋</p>
                <p>Починайте переписку!</p>
              </div>
            )}
            {messages.map((msg) => {
              const isMe = msg.sender_id === myId;
              return (
                <div key={msg.id} className={`flex ${isMe ? "justify-end" : "justify-start"}`}>
                  <div
                    className={`max-w-xs lg:max-w-md px-4 py-2.5 rounded-2xl text-sm ${
                      isMe
                        ? "bg-blue-600 text-white rounded-br-sm"
                        : "bg-gray-800 border border-gray-700 text-gray-200 rounded-bl-sm"
                    }`}
                  >
                    <p className="leading-relaxed">{msg.content}</p>
                    <p className={`text-[10px] mt-1 ${isMe ? "text-blue-200" : "text-gray-600"} text-right`}>
                      {formatTime(msg.created_at)}
                    </p>
                  </div>
                </div>
              );
            })}
            <div ref={messagesEndRef} />
          </div>

          {/* Поле введення */}
          <form onSubmit={handleSend} className="px-4 py-4 border-t border-gray-700 flex gap-3">
            <input
              value={newMsg}
              onChange={(e) => setNewMsg(e.target.value)}
              placeholder="Напишіть повідомлення..."
              className="flex-1 bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-sm focus:border-blue-500 focus:outline-none transition-colors"
            />
            <button
              type="submit"
              disabled={sending || !newMsg.trim()}
              className="px-5 py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-700 disabled:text-gray-500 rounded-xl font-semibold text-sm transition-colors"
            >
              {sending ? "..." : "→"}
            </button>
          </form>
        </div>
      ) : (
        <div className="flex-1 flex items-center justify-center text-center">
          <div className="space-y-3">
            <p className="text-5xl">💬</p>
            <p className="text-gray-400 font-semibold">Оберіть друга для спілкування</p>
            <p className="text-gray-600 text-sm">Натисніть на контакт зліва щоб відкрити чат</p>
          </div>
        </div>
      )}
    </div>
  );
}
