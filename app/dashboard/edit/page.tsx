import { redirect } from "next/navigation";
import { getSession } from "@/app/lib/session";
import { prisma } from "@/app/lib/prisma";
import EditProfileForm from "./EditProfileForm";
import Navbar from "@/app/components/Navbar";

export default async function EditProfilePage() {
  const session = await getSession();
  if (!session) redirect("/login");

  const user = await prisma.user.findUnique({
    where: { id: session.id },
    include: { profile: true },
  });
  if (!user) redirect("/login");

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      <Navbar userName={`${user.first_name} ${user.last_name}`} />
      <div className="flex flex-col items-center justify-center py-12 px-4">
        <EditProfileForm
          initialBio={user.profile?.bio || ""}
          initialCountry={user.profile?.country || ""}
          initialAvatarUrl={user.profile?.avatar_url || null}
          initialVisibility={user.profile?.visibility || "public"}
        />
      </div>
    </div>
  );
}
