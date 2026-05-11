"use client";

import { useState } from "react";
import PostCard from "./PostCard";

type PostData = {
  id: number;
  content: string;
  media_url: string | null;
  created_at: string;
  is_edited: boolean;
  user: { id: number; first_name: string; last_name: string; level: number };
  _count: { comments: number };
};

export default function CommunityFeed({
  initialPosts,
  currentUserId,
}: {
  initialPosts: PostData[];
  currentUserId: number;
}) {
  const [posts, setPosts] = useState<PostData[]>(initialPosts);

  const handleDelete = (id: number) => {
    setPosts((prev) => prev.filter((p) => p.id !== id));
  };

  if (posts.length === 0) {
    return (
      <div className="text-center py-16 text-gray-600">
        <p className="text-4xl mb-3">💬</p>
        <p>Поки що немає постів. Будь першим!</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {posts.map((post) => (
        <PostCard
          key={post.id}
          post={post}
          currentUserId={currentUserId}
          onDelete={handleDelete}
          isOwner={post.user.id === currentUserId}
        />
      ))}
    </div>
  );
}
