import { Outlet } from "react-router-dom";
import auth from "@/assets/auth.png";

export default function AuthLayout() {
  return (
    <div className="min-h-screen lg:grid lg:grid-cols-2">
      <div
        className="hidden lg:block bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: `url(${auth})` }}
      />

       <div className="relative flex min-h-screen items-center justify-center bg-background overflow-hidden">
        <div
          className="absolute inset-0 opacity-[0.5]"
          style={{
            backgroundImage: `radial-gradient(#3B82F6 1px, transparent 1px)`,
            backgroundSize: "24px 24px",
          }}
        />
        <div className="relative z-10 w-full">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
