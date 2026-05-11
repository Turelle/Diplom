import { redirect } from "next/navigation";
import { getSession } from "@/app/lib/session";
import { prisma } from "@/app/lib/prisma";
import Navbar from "@/app/components/Navbar";
import ChatClient from "./ChatClient";

export default async function ChatPage() {
  const session = await getSession();
  if (!session) redirect("/login");

  const user = await prisma.user.findUnique({
    where: { id: session.id },
    select: { first_name: true, last_name: true },
  });
  if (!user) redirect("/login");

  const userName = `${user.first_name} ${user.last_name}`;

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      <Navbar userName={userName} />
      <div className="max-w-6xl mx-auto px-4 py-6">
        <div className="mb-6">
          <h2 className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-500">
            Чати
          </h2>
          <p className="text-gray-400 mt-1 text-sm">Спілкуйтеся з друзями у реальному часі</p>
        </div>
        <ChatClient myId={session.id} />
      </div>
    </div>
  );
}
