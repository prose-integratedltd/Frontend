import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.tsx";
import { TooltipProvider } from "./components/ui/tooltip.tsx";
import ReduxProvider from "./store/provider.tsx";
import { Toaster } from "sonner";
import { QueryClientProvider } from "@tanstack/react-query";
import query from "./app/query.ts";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <QueryClientProvider client={query}>
      <ReduxProvider>
        <TooltipProvider>
          <App />
        </TooltipProvider>
      </ReduxProvider>
    </QueryClientProvider>
    <Toaster richColors closeButton position="top-right" duration={8000} />
  </StrictMode>,
);
