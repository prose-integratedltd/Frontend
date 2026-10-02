import { useAppSelector } from "@/store/hooks";
import Account from "@/pages/Account";
import { DashboardPage } from "@/features/dashboard/pages/DashboardPage";

export default function HomePage() {
  const user = useAppSelector((state) => state.auth.user);
  const isManager = user?.roles.some(
    (role) => role.trim().toLowerCase() === "manager",
  );

  if (isManager || user?.department === "ADM" || user?.is_superuser) {
    return <DashboardPage />;
  }

  return <Account />;
}
