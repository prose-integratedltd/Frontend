import { Loader2, Sparkles } from "lucide-react";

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
        <div className="relative flex h-20 w-20 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-lg animate-bounce-in">
          <Sparkles className="h-10 w-10" />
          <span className="absolute inline-flex h-full w-full animate-ping rounded-2xl bg-primary opacity-25"></span>
        </div>

        <div className="space-y-1.5 mt-2">
          <h1 className="font-sans text-3xl font-bold tracking-tight sm:text-4xl">
            Welcome
          </h1>
          <p className="text-sm font-medium text-muted-foreground max-w-xs">
            Preparing your workspace...
          </p>
        </div>
      </div>

      <div className="absolute bottom-16 flex flex-col items-center gap-2">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
        <span className="text-xs font-semibold tracking-wider uppercase text-muted-foreground/60">
          Loading
        </span>
      </div>
    </div>
  );
}
