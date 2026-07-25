import { Loader2, Sparkles } from "lucide-react";
import logo from "@/assets/logo.png";

interface LoaderProps {
  isExiting: boolean;
}

export default function Loader({ isExiting }: LoaderProps) {
  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center overflow-hidden bg-[radial-gradient(circle_at_top,_rgba(37,99,235,0.16),_transparent_55%)] text-foreground transition-opacity duration-300 ease-in-out ${
        isExiting ? "pointer-events-none opacity-0" : "opacity-100"
      }`}
    >
      <div className="absolute inset-0 bg-background/80 backdrop-blur-sm" />

      <div className="relative flex w-full max-w-md flex-col items-center px-6 text-center">
        <div className="mb-5 rounded-lg border border-border/70 bg-background/90 p-4 shadow-2xl shadow-black/10">
          <img src={logo} alt="ProseOne logo" className="h-16 w-16 rounded-lg object-contain" />
        </div>

        <div className="w-full rounded-lg border border-primary/20 bg-background/90 px-6 py-6 shadow-xl shadow-primary/10">
          <div className="mb-4 flex justify-center">
            <div className="relative flex h-14 w-14 items-center justify-center rounded-full border border-primary/30 bg-primary/10">
              <Loader2 className="h-7 w-7 animate-spin text-primary" />
            </div>
          </div>

          <h2 className="text-xl font-semibold tracking-tight text-foreground">
            Preparing your workspace
          </h2>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            Syncing your session and loading the operational dashboard.
          </p>

          <div className="mt-5 flex items-center justify-center gap-2 text-[10px] font-semibold uppercase tracking-[0.3em] text-muted-foreground/80">
            <Sparkles className="h-3.5 w-3.5" />
            One moment please
          </div>
        </div>
      </div>
    </div>
  );
}
