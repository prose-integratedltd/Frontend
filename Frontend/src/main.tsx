import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.tsx";
import { TooltipProvider } from "./components/ui/tooltip.tsx";
import ReduxProvider from "./store/provider.tsx";
import { Toaster } from "sonner"

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ReduxProvider>
      <TooltipProvider>
        <App />
        <Toaster richColors closeButton position="top-right" duration={8000} />
      </TooltipProvider>
    </ReduxProvider>
  </StrictMode>,
);