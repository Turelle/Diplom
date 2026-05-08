import { redirect } from "next/navigation";

// Перенаправляємо на загальну сторінку налаштувань
// яка вже підтримує і студентів, і викладачів через getAnySession()
export default function TeacherSettingsPage() {
  redirect("/settings");
}
