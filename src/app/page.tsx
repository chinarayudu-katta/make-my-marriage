import { HomeDashboard } from "@/components/dashboard/home-dashboard";
import { getCurrentUser } from "@/server/auth/session";
import { redirect } from "next/navigation";

export default async function HomePage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return <HomeDashboard />;
}
