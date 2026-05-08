import { redirect } from "next/navigation";
import { getAnySession } from "@/app/lib/session";
import { prisma } from "@/app/lib/prisma";
import SettingsClient from "./SettingsClient";

export default async function SettingsPage() {
  const session = await getAnySession();
  if (!session) redirect("/login");

  let userName = "Користувач";
  let backHref = "/home";

  if (session.role === "student") {
    const user = await prisma.user.findUnique({
      where: { id: session.id },
      select: { first_name: true, last_name: true },
    });
    if (!user) redirect("/login");
    userName = `${user.first_name} ${user.last_name}`;
    backHref = "/home";
  } else {
    const teacher = await prisma.teacher.findUnique({
      where: { id: session.id },
      select: { first_name: true, last_name: true },
    });
    if (!teacher) redirect("/teacher/login");
    userName = `${teacher.first_name} ${teacher.last_name}`;
    backHref = "/teacher/home";
  }

  return <SettingsClient userName={userName} backHref={backHref} />;
}
