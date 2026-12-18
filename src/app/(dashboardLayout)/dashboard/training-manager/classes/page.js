import { redirect } from "next/navigation";

// Class schedules live inside each batch now
export default function ClassesPage() {
  redirect("/dashboard/training-manager/batch");
}
