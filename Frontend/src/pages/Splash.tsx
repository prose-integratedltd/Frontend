import { Loader2, Sparkles, Loader2Icon } from "lucide-react";
import logo from "@/assets/logo.png"

interface SplashProps {
  isExiting: boolean;
}

export default function Splash({ isExiting }: SplashProps) {
  return (
    <div
      className={`
        fixed inset-0 z-50 flex flex-col items-center justify-center 
        bg-background text-foreground transition-opacity duration-300 ease-in-out
        ${isExiting ? "opacity-0 pointer-events-none" : "opacity-100"}
      `}
    >
      {/* Brand/Logo Section Container */}
      <div className="flex flex-col items-center gap-4 text-center">
        <div className="relative flex items-center justify-center text-primary-foreground animate-bounce-in">

          <img src={logo} className="rounded-xl" />
          
          <span className="absolute inline-flex h-full w-full animate-ping rounded-xl bg-primary opacity-15"></span>
        </div>

        <div className="space-y-1.5 mt-2">
          <h1 className="font-sans text-3xl font-bold tracking-tight sm:text-4xl">
            ProseOne
          </h1>
          <p className="text-sm font-medium text-muted-foreground max-w-xs">
            Preparing your workspace...
          </p>
        </div>
      </div>

      <div className="absolute bottom-16 flex flex-col items-center gap-2">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <span className="text-xs font-semibold tracking-wider uppercase text-muted-foreground/60">
          Loading
        </span>
      </div>
    </div>
  );
}
