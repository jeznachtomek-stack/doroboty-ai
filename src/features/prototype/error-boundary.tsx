import { Component, useEffect, useRef, useState, type ReactNode } from "react";
import { OctagonAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { recordError } from "./error-log";
import { STORAGE_KEY } from "./storage";

/**
 * Last-resort safety net around the whole app. It renders outside the router and the
 * prototype store, so the fallback must not depend on either.
 */
export class AppErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(error: unknown) {
    recordError(error, "render");
  }
  render() {
    return this.state.failed ? <CrashScreen /> : this.props.children;
  }
}

/** `?debug=crash` in the hash query deliberately opens the recovery screen (moderators, tests). */
export function DebugCrashProbe() {
  const query = window.location.hash.split("?")[1] ?? "";
  if (new URLSearchParams(query).get("debug") === "crash")
    throw new Error("Test ekranu awaryjnego (?debug=crash)");
  return null;
}

function downloadSavedScenario(): boolean {
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(STORAGE_KEY);
  } catch {
    raw = null;
  }
  if (!raw) return false;
  // The raw text is saved as-is: it may be the very data the app could not read.
  const url = URL.createObjectURL(new Blob([raw], { type: "application/json" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = `doroboty-scenariusz-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  return true;
}

export function CrashScreen() {
  const title = useRef<HTMLHeadingElement>(null);
  const [message, setMessage] = useState("");
  useEffect(() => title.current?.focus(), []);
  return (
    <div className="min-h-dvh bg-background text-foreground">
      <main className="app-crash">
        <p className="app-crash-context">DoRoboty.ai · Prototyp</p>
        <h1 ref={title} tabIndex={-1} className="outline-none">
          Ta strona przestała działać
        </h1>
        <p className="app-crash-lead">
          Wystąpił nieoczekiwany błąd. Twoje zmiany zapisane w tej przeglądarce nie zostały
          usunięte.
        </p>
        <div className="dr-alert dr-alert--error" role="alert">
          <OctagonAlert aria-hidden="true" />
          <p className="dr-alert-title">Nie udało się wyświetlić widoku</p>
          <div className="dr-alert-body">
            <p>
              Odśwież stronę. Jeśli błąd wraca, pobierz swoje dane, a potem zresetuj scenariusz w
              ustawieniach albo wyczyść dane tej strony w przeglądarce.
            </p>
          </div>
          <div className="dr-alert-actions app-crash-actions">
            <Button
              variant="outline"
              onClick={() =>
                setMessage(
                  downloadSavedScenario()
                    ? "Pobrano plik z Twoimi danymi."
                    : "W tej przeglądarce nie ma zapisanych zmian do pobrania.",
                )
              }
            >
              Pobierz moje dane
            </Button>
            <Button onClick={() => window.location.reload()}>Odśwież stronę</Button>
          </div>
        </div>
        <p className="app-crash-status" role="status">
          {message}
        </p>
        <a className="app-crash-link" href="./">
          Przejdź na stronę główną
        </a>
      </main>
    </div>
  );
}
