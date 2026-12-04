import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { Link, useParams, useSearchParams } from "react-router";
import { CircleCheck, Info, OctagonAlert } from "lucide-react";
import { BackLink } from "@/components/back-link";
import { Button, buttonVariants } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import {
  companyReservation,
  currentPerson,
  declineReasonLabels,
  declineReasons,
  RESERVATION_DEPOSIT_PLN,
  type DeclineReason,
  type Reservation,
} from "./model";
import {
  clearReservationLog,
  exportReservationLog,
  logReservationEvent,
  readReservationLog,
  type ReservationEvent,
} from "./reservation-log";
import { NotFound } from "./shell";
import { usePrototype } from "./store";

/** Offer copy, verbatim from test T3 (bet-pack.md, rev. 4). Do not rephrase. */
export const P9_TITLE = "Zarezerwuj kolejną rekrutację w DoRoboty";
export const P9_PROMISE =
  "Krótką listę 3–5 osób wartych rozmowy dostaniesz w 2 dni od 30. zgłoszenia.";
export const P9_DEPOSIT = `Zaliczka ${RESERVATION_DEPOSIT_PLN} zł netto, bezzwrotna, zaliczana na poczet publikacji w ciągu 90 dni.`;
const TERMS_CHECK = "Rozumiem, że zaliczka jest bezzwrotna i zaliczana na poczet publikacji";
const SAVE_DELAY_MS = 700;

export function reservationPath(jobId: string) {
  return `/app/oferty/${jobId}/kolejna-rekrutacja`;
}

type Tone = "success" | "info" | "error";
const toneIcon = { success: CircleCheck, info: Info, error: OctagonAlert } as const;

/** State badge: outline + icon + word (never a category colour). */
export function StateBadge({ tone, children }: { tone: Tone; children: ReactNode }) {
  const Icon = toneIcon[tone];
  return (
    <span className={`dr-status dr-status--${tone}`}>
      <Icon aria-hidden="true" />
      {children}
    </span>
  );
}

function Alert({
  tone,
  title,
  children,
  role,
  titleRef,
  actions,
}: {
  tone: Tone;
  title: string;
  children?: ReactNode;
  role?: "alert" | "status";
  titleRef?: React.Ref<HTMLParagraphElement>;
  actions?: ReactNode;
}) {
  const Icon = toneIcon[tone];
  return (
    <div className={`dr-alert dr-alert--${tone}`} role={role}>
      <Icon aria-hidden="true" />
      <p className="dr-alert-title" ref={titleRef} tabIndex={titleRef ? -1 : undefined}>
        {title}
      </p>
      {children ? <div className="dr-alert-body">{children}</div> : null}
      {actions ? <div className="dr-alert-actions">{actions}</div> : null}
    </div>
  );
}

/** Status after a decision, used in „Moje oferty” and on the overview. */
export function ReservationStatus({ reservation }: { reservation: Reservation }) {
  if (reservation.status === "reserved")
    return <StateBadge tone="success">Kolejna rekrutacja zarezerwowana</StateBadge>;
  if (reservation.status === "declined")
    return <StateBadge tone="info">Odmowa zapisana</StateBadge>;
  return <StateBadge tone="info">Oferta: kolejna rekrutacja</StateBadge>;
}

/** Entry A on the process sheet: shown while the company's offer waits for a decision. */
export function ReservationEntryNotice({ companyId }: { companyId: string }) {
  const { state } = usePrototype();
  const reservation = companyReservation(state, companyId);
  if (reservation?.status !== "offered") return null;
  const job = state.jobs.find((x) => x.id === reservation.jobId);
  return (
    <Alert tone="info" title="Pierwszy kandydat jest na kolejnym etapie" role="status">
      <p>
        Możesz już zarezerwować kolejną rekrutację z krótką listą 3–5 osób
        {job ? ` (rekrutacja: ${job.title})` : ""}.
      </p>
      <Link className="p9-link" to={reservationPath(reservation.jobId)}>
        Zobacz ofertę kolejnej rekrutacji
      </Link>
    </Alert>
  );
}

type View = "offer" | "confirm" | "sending" | "reserved" | "decline" | "declined";
const previewStates: { n: number; label: string; view: View; error?: boolean }[] = [
  { n: 1, label: "Oferta", view: "offer" },
  { n: 2, label: "Potwierdzenie", view: "confirm" },
  { n: 3, label: "Wysyłanie", view: "sending" },
  { n: 4, label: "Zarezerwowano", view: "reserved" },
  { n: 5, label: "Odmowa: powód", view: "decline" },
  { n: 6, label: "Odmowa zapisana", view: "declined" },
  { n: 7, label: "Błąd zapisu", view: "confirm", error: true },
];

function initialView(reservation: Reservation | undefined): View {
  if (reservation?.status === "reserved") return "reserved";
  if (reservation?.status === "declined") return "declined";
  return "offer";
}

export function ReservationOfferPage() {
  const { id } = useParams();
  const [params] = useSearchParams();
  const debug = params.has("debug");
  const { state, run } = usePrototype();
  const person = currentPerson(state)!;
  const job = state.jobs.find((x) => x.id === id && x.companyId === person.companyId);
  const company = state.companies.find((x) => x.id === person.companyId);
  const reservation = companyReservation(state, person.companyId);

  const [view, setView] = useState<View>(() => initialView(reservation));
  const [error, setError] = useState(false);
  const [accepted, setAccepted] = useState(false);
  const [reason, setReason] = useState<DeclineReason | null>(null);
  const [savingReason, setSavingReason] = useState<DeclineReason | null>(null);
  const [otherText, setOtherText] = useState("");
  const [failNext, setFailNext] = useState(false);
  const [preview, setPreview] = useState(false);
  const focusRef = useRef<HTMLElement | null>(null);
  const shouldFocus = useRef(false);
  const timer = useRef<number | undefined>(undefined);

  const ids = { companyId: person.companyId ?? "", jobId: id ?? "" };
  const log = (type: ReservationEvent["type"], detail?: string) =>
    logReservationEvent({ ...ids, type, detail });

  useEffect(() => () => window.clearTimeout(timer.current), []);
  useEffect(() => {
    if (view === "offer" && reservation?.status === "offered" && !preview) log("offer_shown");
    // Log once per arrival at the offer view.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [view]);
  useLayoutEffect(() => {
    if (shouldFocus.current) {
      focusRef.current?.focus();
      shouldFocus.current = false;
    }
  }, [view, error]);

  if (!job || !company) return <NotFound />;

  function go(next: View, nextError = false) {
    shouldFocus.current = true;
    setError(nextError);
    setView(next);
  }
  function save(perform: () => boolean, onDone: () => void, onFail: () => void) {
    timer.current = window.setTimeout(() => {
      const ok = !failNext && perform();
      setFailNext(false);
      setSavingReason(null);
      if (ok) onDone();
      else {
        log("save_failed");
        onFail();
      }
    }, SAVE_DELAY_MS);
  }
  function reserve() {
    log("reserve_submitted");
    setPreview(false);
    setView("sending");
    setError(false);
    save(
      () => run({ type: "reservation_reserve" }),
      () => {
        log("reserved");
        go("reserved");
      },
      () => go("confirm", true),
    );
  }
  function decline(value: DeclineReason) {
    setReason(value);
    setSavingReason(value);
    setError(false);
    setPreview(false);
    log("decline_reason", value);
    save(
      () => run({ type: "reservation_decline", reason: value, text: otherText }),
      () => {
        log("decline_saved", value === "other" && otherText ? `other: ${otherText}` : value);
        go("declined");
      },
      () => go("decline", true),
    );
  }
  function reopen() {
    log("decision_changed");
    if (reservation && reservation.status !== "offered") run({ type: "reservation_reopen" });
    setAccepted(false);
    setReason(null);
    setOtherText("");
    setPreview(false);
    go("offer");
  }

  const eligible = Boolean(reservation) || preview;
  const firstApplication = state.applications.find((x) => x.jobId === job.id);
  const sending = view === "sending";
  const contextBadge =
    reservation?.trigger === "day21" ? (
      <StateBadge tone="info">21 dni od publikacji</StateBadge>
    ) : (
      <StateBadge tone="info">Kandydat na kolejnym etapie</StateBadge>
    );

  const declineSummary =
    reservation?.status === "declined" && reservation.reason
      ? declineReasonLabels[reservation.reason] +
        (reservation.reasonText ? `: „${reservation.reasonText}”` : "")
      : reason
        ? declineReasonLabels[reason] + (reason === "other" && otherText ? `: „${otherText}”` : "")
        : "";

  const errorAlert = error ? (
    <Alert
      tone="error"
      title="Nie udało się zapisać decyzji"
      role="alert"
      titleRef={(node) => {
        focusRef.current = node;
      }}
      actions={
        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            log("retry");
            if (view === "decline" && reason) decline(reason);
            else reserve();
          }}
        >
          Spróbuj ponownie
        </Button>
      }
    >
      <p>Nic nie zostało pobrane. Spróbuj ponownie.</p>
    </Alert>
  ) : null;

  let card: ReactNode;
  if (view === "offer")
    card = (
      <>
        <Price />
        <dl className="dr-fields">
          <div>
            <dt>Zaliczka</dt>
            <dd>{P9_DEPOSIT}</dd>
          </div>
          <div>
            <dt>Jeśli nie opublikujesz w ciągu 90 dni</dt>
            <dd>Zaliczka przepada (jest bezzwrotna)</dd>
          </div>
        </dl>
        <div className="p9-actions">
          <Button
            size="lg"
            onClick={() => {
              log("confirm_opened");
              go("confirm");
            }}
          >
            Rezerwuję i płacę zaliczkę
          </Button>
          <Button
            variant="outline"
            onClick={() => {
              log("decline_opened");
              go("decline");
            }}
          >
            Nie teraz
          </Button>
        </div>
      </>
    );
  else if (view === "confirm" || view === "sending")
    card = (
      <>
        <h3
          className="p9-step-title"
          tabIndex={-1}
          ref={(node) => {
            if (!error) focusRef.current = node;
          }}
        >
          Potwierdź rezerwację
        </h3>
        <dl className="dr-fields">
          <div>
            <dt>Rezerwacja dla</dt>
            <dd>{company.name}</dd>
          </div>
          <div>
            <dt>Płacisz teraz</dt>
            <dd>{RESERVATION_DEPOSIT_PLN} zł netto zaliczki (symulacja)</dd>
          </div>
          <div>
            <dt>Dostajesz</dt>
            <dd>Krótką listę 3–5 osób wartych rozmowy w 2 dni od 30. zgłoszenia</dd>
          </div>
          <div>
            <dt>Jeśli nie opublikujesz w ciągu 90 dni</dt>
            <dd>Zaliczka przepada (jest bezzwrotna)</dd>
          </div>
        </dl>
        <label className="dr-choice">
          <Checkbox
            checked={accepted || (preview && view === "sending")}
            disabled={sending}
            onCheckedChange={(checked) => {
              setAccepted(checked);
              log(checked ? "terms_checked" : "terms_unchecked");
            }}
          />
          <span>{TERMS_CHECK}</span>
        </label>
        {errorAlert}
        <div className="p9-actions">
          <Button
            size="lg"
            disabled={!accepted && !sending}
            aria-busy={sending || undefined}
            onClick={sending ? undefined : reserve}
          >
            {sending ? "Rezerwuję…" : `Potwierdzam i płacę ${RESERVATION_DEPOSIT_PLN} zł`}
          </Button>
          <Button
            variant="link"
            disabled={sending}
            onClick={() => {
              log("confirm_back");
              go("offer");
            }}
          >
            Wróć
          </Button>
        </div>
      </>
    );
  else if (view === "reserved")
    card = (
      <>
        <Alert
          tone="success"
          title="Rezerwacja przyjęta"
          titleRef={(node) => {
            focusRef.current = node;
          }}
        >
          <p>
            {P9_PROMISE} Zaliczkę {RESERVATION_DEPOSIT_PLN} zł zaliczymy na poczet publikacji w
            ciągu 90 dni.
          </p>
        </Alert>
        <StateBadge tone="success">Zaliczka {RESERVATION_DEPOSIT_PLN} zł (symulacja)</StateBadge>
        <div className="p9-actions">
          <Link className={buttonVariants({ variant: "outline" })} to="/app/kandydaci">
            Wróć do rekrutacji
          </Link>
          <Button variant="link" onClick={reopen}>
            Zmień decyzję
          </Button>
        </div>
      </>
    );
  else if (view === "decline")
    card = (
      <>
        <fieldset className="dr-choice-group" disabled={savingReason !== null}>
          <legend
            className="p9-step-title"
            tabIndex={-1}
            ref={(node) => {
              if (!error) focusRef.current = node;
            }}
          >
            Co zdecydowało?
          </legend>
          {declineReasons.map((value) => (
            <button
              key={value}
              type="button"
              className="dr-choice"
              aria-pressed={reason === value}
              aria-busy={savingReason === value || undefined}
              onClick={() => {
                if (value === "other") {
                  setReason("other");
                  log("decline_reason", "other");
                } else decline(value);
              }}
            >
              <span className="p9-radio" aria-hidden="true" />
              {declineReasonLabels[value]}
              {savingReason === value ? <span className="p9-spinner" aria-hidden="true" /> : null}
            </button>
          ))}
        </fieldset>
        {reason === "other" ? (
          <div className="p9-other">
            <label className="p9-label" htmlFor="p9-other">
              Dodaj kilka słów <span>(opcjonalnie)</span>
            </label>
            <Textarea
              id="p9-other"
              className="ph-no-capture"
              rows={3}
              maxLength={2000}
              value={otherText}
              disabled={savingReason !== null}
              onChange={(event) => setOtherText(event.target.value)}
            />
            <Button
              variant="outline"
              aria-busy={savingReason === "other" || undefined}
              disabled={savingReason !== null}
              onClick={() => decline("other")}
            >
              {savingReason === "other" ? "Zapisuję…" : "Zapisz powód"}
            </Button>
          </div>
        ) : null}
        {errorAlert}
        <Button
          variant="link"
          className="self-start"
          disabled={savingReason !== null}
          onClick={() => {
            log("decline_back");
            setReason(null);
            go("offer");
          }}
        >
          Jednak chcę zarezerwować
        </Button>
      </>
    );
  else
    card = (
      <>
        <Alert
          tone="info"
          title="Zapisaliśmy Twoją odpowiedź"
          titleRef={(node) => {
            focusRef.current = node;
          }}
        >
          <p className="p9-quote ph-no-capture">{declineSummary}</p>
        </Alert>
        <Button variant="link" className="self-start" onClick={reopen}>
          Zmień decyzję
        </Button>
      </>
    );

  return (
    <div className="p9">
      <BackLink to="/app/oferty">Moje oferty</BackLink>
      <div className="p9-context">
        <span className="p9-mono">Rekrutacja · {job.title}</span>
        {eligible ? contextBadge : null}
      </div>
      <h1>{P9_TITLE}</h1>
      <p className="p9-lead">{P9_PROMISE}</p>
      {eligible ? (
        <div className="p9-grid">
          <section aria-labelledby="p9-what">
            <h2 id="p9-what">Za co płacisz</h2>
            <ol className="p9-steps">
              <li>
                <span className="p9-step-n">01</span>
                <div>
                  <h3>Krótka lista 3–5 osób</h3>
                  <p>
                    Osoby warte rozmowy przy Twojej kolejnej roli. Listę przygotowuje Twój opiekun w
                    DoRoboty.
                  </p>
                </div>
              </li>
              <li>
                <span className="p9-step-n">02</span>
                <div>
                  <h3>W 2 dni od 30. zgłoszenia</h3>
                  <p>Dwa dni liczymy od 30. zgłoszenia.</p>
                </div>
              </li>
              <li>
                <span className="p9-step-n">03</span>
                <div>
                  <h3>Zaliczka idzie na publikację</h3>
                  <p>
                    {RESERVATION_DEPOSIT_PLN} zł zaliczamy na poczet publikacji, jeśli opublikujesz
                    ofertę w ciągu 90 dni.
                  </p>
                </div>
              </li>
            </ol>
          </section>
          <aside className="p9-card" aria-label="Oferta rezerwacji">
            <div className="p9-card-head">
              <span>Oferta · rezerwacja</span>
              <span>Prototyp · płatność symulowana</span>
            </div>
            <div className="p9-card-body">{card}</div>
          </aside>
        </div>
      ) : (
        <div className="p9-empty">
          <p>
            Oferta pojawi się, gdy pierwszy kandydat w Twojej firmie przejdzie na „Kolejny etap”.
          </p>
          <Link className={buttonVariants({ variant: "outline" })} to="/app/kandydaci">
            Przejdź do kandydatów
          </Link>
        </div>
      )}
      {eligible ? <p className="p9-foot">Listę przygotowuje Twój opiekun w DoRoboty.</p> : null}
      {debug ? (
        <DebugPanel
          onPreview={(item) => {
            setPreview(true);
            setAccepted(item.view !== "confirm" || Boolean(item.error));
            setReason(item.view === "declined" ? "no_role" : null);
            setSavingReason(null);
            setError(Boolean(item.error));
            setView(item.view);
          }}
          onPrepare={() => {
            if (!firstApplication) return;
            if (run({ type: "reservation_prepare", applicationId: firstApplication.id })) {
              log("scenario_prepared", firstApplication.candidateName);
              setPreview(false);
              setAccepted(false);
              setReason(null);
              setView("offer");
            }
          }}
          prepareTarget={firstApplication}
          onDay21={() => {
            if (run({ type: "reservation_day21", jobId: job.id })) log("day21_simulated");
          }}
          failNext={failNext}
          onFailNext={setFailNext}
        />
      ) : null}
    </div>
  );
}

function Price() {
  return (
    <div className="p9-price">
      <span className="p9-num">{RESERVATION_DEPOSIT_PLN} zł</span>
      <span className="p9-mono">netto · zaliczka</span>
    </div>
  );
}

function DebugPanel({
  onPreview,
  onPrepare,
  prepareTarget,
  onDay21,
  failNext,
  onFailNext,
}: {
  onPreview: (item: (typeof previewStates)[number]) => void;
  onPrepare: () => void;
  prepareTarget?: { id: string; candidateName: string };
  onDay21: () => void;
  failNext: boolean;
  onFailNext: (value: boolean) => void;
}) {
  const [events, setEvents] = useState(readReservationLog);
  useEffect(() => {
    const refresh = () => setEvents(readReservationLog());
    window.addEventListener("p9-log", refresh);
    return () => window.removeEventListener("p9-log", refresh);
  }, []);
  return (
    <section className="p9-debug" aria-label="Panel moderatora (debug)">
      <p className="p9-mono">Panel moderatora · widoczny tylko z ?debug</p>
      <div className="p9-debug-row">
        <span className="p9-mono">Podgląd stanu:</span>
        {previewStates.map((item) => (
          <button
            key={item.n}
            type="button"
            className="p9-debug-btn"
            title={item.label}
            onClick={() => onPreview(item)}
          >
            {item.n}
          </button>
        ))}
      </div>
      <div className="p9-debug-row">
        <button
          type="button"
          className="p9-debug-btn"
          onClick={onPrepare}
          disabled={!prepareTarget}
        >
          Przygotuj scenariusz
        </button>
        <button type="button" className="p9-debug-btn" onClick={onDay21}>
          Symuluj 21. dzień
        </button>
        <label className="p9-debug-check">
          <input
            type="checkbox"
            checked={failNext}
            onChange={(event) => onFailNext(event.target.checked)}
          />
          Następny zapis zakończy się błędem
        </label>
      </div>
      {prepareTarget ? (
        <p className="p9-debug-note">
          Scenariusz: {prepareTarget.candidateName} na etapie „Pierwsza rozmowa odbyta”; badany
          klika „Kolejny etap” na{" "}
          <Link to={`/app/kandydaci/${prepareTarget.id}`}>karcie procesu</Link>.
        </p>
      ) : null}
      <div className="p9-debug-row">
        <span className="p9-mono">Dziennik ({events.length})</span>
        <button type="button" className="p9-debug-btn" onClick={exportReservationLog}>
          Eksportuj JSON
        </button>
        <button type="button" className="p9-debug-btn" onClick={clearReservationLog}>
          Wyczyść
        </button>
      </div>
      <ol className={cn("p9-log", !events.length && "sr-only")}>
        {events
          .slice(-12)
          .reverse()
          .map((event, index) => (
            <li key={`${event.at}-${index}`}>
              <time dateTime={event.at}>{event.at.slice(11, 19)}</time> {event.type}
              {event.detail ? ` · ${event.detail}` : ""}
            </li>
          ))}
      </ol>
    </section>
  );
}
