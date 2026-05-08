"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function JoinGroupButton({ groupId }: { groupId: number }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleJoin = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/community/groups/${groupId}/join`, {
        method: "POST",
      });
      if (res.ok) {
        router.refresh();
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      onClick={handleJoin}
      disabled={loading}
      className="px-6 py-2 bg-purple-600 hover:bg-purple-700 disabled:bg-gray-600 rounded-lg font-semibold transition-colors shadow-lg"
    >
      {loading ? "Приєднуємось..." : "Приєднатися до групи"}
    </button>
  );
}
