import { Outlet } from "react-router-dom";
import hero from "@/assets/hero.png"

export default function AuthLayout() {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="hidden bg-muted lg:flex lg:flex-col lg:justify-center lg:px-20">
        <div className="max-w-md space-y-6">
          <img src={hero} alt="Logo" className="h-14 w-14" />

          <div>
            <h1 className="text-4xl font-bold">ProseOne ERP</h1>

            <p className="mt-4 text-muted-foreground leading-relaxed">
              Enterprise Resource Planning platform for operations, assets,
              maintenance and workforce management.
            </p>
          </div>
        </div>
      </div>

      <Outlet />
    </div>
  );
}
