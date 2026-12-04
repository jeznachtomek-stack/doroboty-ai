import { useState, type ChangeEvent } from "react";
import { useSearchParams } from "react-router";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { usePrototype } from "./store";
import { serializeState, MAX_IMPORT_BYTES } from "./storage";
import { PageTitle } from "./shell";
import { clearErrorLog, readErrorLog, type ErrorEvent } from "./error-log";

export function downloadText(name: string, text: string, type = "application/json") {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
export function SettingsPage() {
  const { state, reset, importState, original } = usePrototype();
  const [pending, setPending] = useState<"reset" | "import" | null>(null);
  const [raw, setRaw] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [params] = useSearchParams();
  const debug = params.has("debug");
  async function readFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    setError("");
    if (!file) return;
    if (file.size > MAX_IMPORT_BYTES) {
      setError("Plik jest za duży (maksymalnie 2 MB).");
      return;
    }
    try {
      setRaw(await file.text());
      setPending("import");
    } catch {
      setError("Nie udało się odczytać pliku.");
    }
  }
  function confirm() {
    if (pending === "reset") {
      reset();
      setMessage("Przywrócono scenariusz początkowy.");
    } else if (importState(raw)) {
      setMessage("Dane zostały zaimportowane.");
    }
    setPending(null);
  }
  return (
    <>
      <PageTitle>Ustawienia prototypu</PageTitle>
      <section className="prototype-panel prototype-form">
        <h2>Dane scenariusza</h2>
        <p>
          Zmiany są zapisane tylko w tej przeglądarce. Wysłanie linku innej osobie nie przenosi
          Twoich danych. Eksport pozwala przekazać scenariusz lub zachować kopię przed resetem.
        </p>
        <div className="flex flex-wrap gap-3">
          <Button
            variant="outline"
            onClick={() => downloadText("doroboty-scenariusz.json", serializeState(state))}
          >
            Eksportuj dane
          </Button>
          <Button variant="outline" render={<label />}>
            Importuj dane
            <input
              className="sr-only"
              type="file"
              accept="application/json,.json"
              aria-label="Importuj plik scenariusza"
              onChange={readFile}
            />
          </Button>
          {original !== null && (
            <Button
              variant="outline"
              onClick={() =>
                downloadText("doroboty-zapis-do-odzyskania.txt", original, "text/plain")
              }
            >
              Pobierz poprzedni zapis
            </Button>
          )}
        </div>
        <Button variant="destructive" onClick={() => setPending("reset")}>
          Resetuj scenariusz
        </Button>
        {error && (
          <p className="error-message" role="alert">
            {error}
          </p>
        )}
        {message && <p role="status">{message}</p>}
      </section>
      <section className="prototype-panel prototype-form mt-6">
        <h2>O prototypie</h2>
        <p>
          Wybór osoby zastępuje logowanie. Propozycje AI, Match Score i podsumowania odtwarzają
          przygotowany scenariusz; nie oceniają kompetencji. Używaj przykładowych danych i CV.
        </p>
      </section>
      {debug && <ErrorLogPanel />}
      <ConfirmDialog
        open={pending !== null}
        onOpenChange={(v) => {
          if (!v) setPending(null);
        }}
        title={pending === "reset" ? "Zresetować scenariusz?" : "Zastąpić dane scenariusza?"}
        description="Ta operacja zastąpi lokalne zmiany. Możesz najpierw wyeksportować dane."
        label={pending === "reset" ? "Resetuj" : "Importuj"}
        pending={false}
        onConfirm={confirm}
      />
    </>
  );
}
/** Moderator view of the local error log, shown only with `?debug`. */
function ErrorLogPanel() {
  const [events, setEvents] = useState<ErrorEvent[]>(() => readErrorLog());
  return (
    <section className="prototype-panel prototype-form mt-6" aria-labelledby="error-log-title">
      <h2 id="error-log-title">Dziennik błędów</h2>
      <p>
        Widoczny tylko z ?debug. Zapisuje typ błędu, krótki komunikat i adres widoku w tej
        przeglądarce; nie zapisuje treści formularzy ani danych scenariusza.
      </p>
      {events.length === 0 ? (
        <p role="status">Brak zapisanych błędów.</p>
      ) : (
        <ol className="space-y-2 text-sm">
          {events
            .slice()
            .reverse()
            .map((event, index) => (
              <li key={`${event.at}-${index}`}>
                <span className="font-mono">{event.at}</span> · {event.source} · {event.name}:{" "}
                {event.message || "(bez komunikatu)"} · {event.route}
              </li>
            ))}
        </ol>
      )}
      <div className="flex flex-wrap gap-3">
        <Button
          variant="outline"
          disabled={events.length === 0}
          onClick={() =>
            downloadText(
              `doroboty-bledy-${new Date().toISOString().slice(0, 10)}.json`,
              JSON.stringify(events, null, 2) + "\n",
            )
          }
        >
          Eksportuj dziennik błędów
        </Button>
        <Button
          variant="outline"
          disabled={events.length === 0}
          onClick={() => {
            clearErrorLog();
            setEvents([]);
          }}
        >
          Wyczyść dziennik błędów
        </Button>
      </div>
    </section>
  );
}
export function PrivacyPage() {
  return (
    <section className="prototype-section max-w-4xl">
      <h1>Prywatność prototypu</h1>
      <div className="mt-6 space-y-5">
        <p>
          Ta wersja służy do ćwiczeń i testów interfejsu. Nie wpisuj prawdziwych danych osobowych
          ani poufnych informacji.
        </p>
        <p>
          Profile, aplikacje i ustawienia pozostają w pamięci tej przeglądarki. Aplikacja nie wysyła
          ich do bazy, dostawcy AI ani systemu analitycznego. Plik eksportu zawiera cały lokalny
          scenariusz, w tym notatki.
        </p>
        <p>
          Możesz usunąć zmiany przyciskiem „Resetuj scenariusz” w ustawieniach lub wyczyścić dane
          witryny w przeglądarce. Hosting może prowadzić własne logi dostępu.
        </p>
        <h2 className="pt-4">Statystyki użycia (PostHog)</h2>
        <p>
          Żeby sprawdzić, jak ludzie korzystają z prototypu, opublikowana wersja wysyła do PostHog
          (serwery w Unii Europejskiej) anonimowe zdarzenia: które widoki otwierasz oraz w które
          przyciski i linki klikasz. Zdarzenie zawiera etykietę przycisku, adres widoku bez
          parametrów wyszukiwania, czas oraz typ przeglądarki i urządzenia.
        </p>
        <p>
          Nie wysyłamy tego, co wpisujesz w pola formularzy, ani treści aplikacji, notatek, CV i
          imion kandydatów. Nie nagrywamy sesji. Projekt PostHog nie zapisuje adresu IP.
        </p>
        <p>
          Statystyki nie używają plików cookie ani pamięci przeglądarki. Anonimowy identyfikator
          istnieje tylko do odświeżenia lub zamknięcia strony, więc kolejnych wizyt nie łączymy ze
          sobą.
        </p>
      </div>
    </section>
  );
}
