import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.tsx";
import { TooltipProvider } from "./components/ui/tooltip.tsx";
import ReduxProvider from "./store/provider.tsx";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ReduxProvider>
      <TooltipProvider>
        <App />
      </TooltipProvider>
    </ReduxProvider>
  </StrictMode>,
);
