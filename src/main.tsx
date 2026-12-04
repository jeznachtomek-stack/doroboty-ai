import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./features/prototype/app";
import { AppErrorBoundary, DebugCrashProbe } from "./features/prototype/error-boundary";
import { installGlobalErrorLogging } from "./features/prototype/error-log";
import { initAnalytics } from "./lib/analytics";
import "./app/globals.css";
installGlobalErrorLogging();
void initAnalytics();
createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <AppErrorBoundary>
      <DebugCrashProbe />
      <App />
    </AppErrorBoundary>
  </StrictMode>,
);
