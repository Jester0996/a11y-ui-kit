import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

// Global styles are imported before the components.
import "./index.css";
import App from "./App";
import { TooltipProvider } from "./components/Tooltip";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <TooltipProvider>
      <App />
    </TooltipProvider>
  </StrictMode>,
);
