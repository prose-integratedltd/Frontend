import { Outlet } from "react-router-dom";
import logo from "@/assets/logo.png";
import GlobalLogisticsScene from "@/components/auth/globe/GlobalLogisticsScene";

export default function AuthLayout() {
  return (
    <div className="min-h-screen lg:grid lg:grid-cols-2">
      <div className="hidden lg:block">
        <GlobalLogisticsScene logoUrl={logo} spinning={true} />
      </div>

      <Outlet />
    </div>
  );
}
