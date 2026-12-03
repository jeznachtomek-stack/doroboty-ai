# P9: reservation offer for the next recruitment (recruiter path)

Status: recruiter path built (direction B), verified locally; caretaker panel not started. Branch `p9-oferta-rezerwacji` from `design-system`.

## Intent

When a company finishes a recruitment in DoRoboty, the recruiter gets an offer: „Zarezerwuj kolejną rekrutację: krótką listę 3–5 osób dostaniesz w 2 dni”, with a 320 zł net deposit, non-refundable and credited towards the publication. The recruiter either reserves (payment simulated) or declines with one of four reasons: „Nie mam kolejnej roli”, „Szukam innym kanałem”, „Kandydaci byli słabi”, „Inny powód”.

Sources: AIPH3 vault `3-Projects/ai-product-heroes-3/prototypes/2026-12-03-tydzien-3-system-weaver-case-forge.md` (Q3.3 brief), `3-Projects/doroboty-ai/supersprint/tydzien-2-ponowny-zakup/05-decyzja.md` (decision rev. 2), `experiments/bet-pack.md` (T3, deposit terms). Opportunity O5, idea P9, test T3.

Scope: recruiter path only. The caretaker panel (manual shortlist, Wizard of Oz) is out of scope for this task. Build only with the project skill `doroboty-miami-ui`, all seven states from `references/screens.md`, state switcher under `?debug`.

## Observation that would change direction (written before the build)

> „Rekruter nie rozumie, za co płaci 320 zł albo że zaliczka jest bezzwrotna.”

### How the prototype lets a test detect it

- The offer states, in separate lines, what the recruiter gets (shortlist of 3–5 people), when (2 days), how much (320 zł net), that the deposit is non-refundable and that it is credited towards the publication. Nothing about the terms is hidden behind a link.
- The confirmation step repeats the terms and requires the checkbox „Rozumiem, że zaliczka jest bezzwrotna i zaliczana na poczet publikacji” before the reservation is possible, so a moderator can see hesitation or a step back.
- After the task the moderator asks, without the screen: „Za co zapłaciłeś/zapłaciłaś 320 zł?” and „Co się stanie z zaliczką, jeśli nie opublikujesz kolejnej oferty?”. A wrong or unsure answer to either question counts as the observation.
- Local event log (no network): offer shown, confirmation opened, „Wróć” from confirmation, checkbox ticked/unticked, reservation, decline reason, „Inny powód” text, decision changed, with timestamps. Visible and exportable under `?debug` for the moderator notes.

## Current screens and data (reviewed)

- Employer persona: Karolina Wiśniewska (`employer-brightlabs`, BrightLabs) with two published jobs: AI Product Manager (2026-09-28, one application from Marek Nowak) and AI Operations Specialist (2026-09-16, no applications).
- Screens: `/app` overview (counts, primary „Przejrzyj kandydatów”), `/app/oferty` (Moje oferty: job rows), `/app/oferty/:id` (job editor), `/app/kandydaci` (applications), `/app/kandydaci/:id` (process sheet with stage buttons).
- Stages: submitted → reviewed → interview_invited → first_conversation_held → continued („Kolejny etap”). The brief's first „continue” decision maps to the first application of a job moved to `continued`. Marek starts at `submitted`, so the real trigger needs four stage changes.
- Day 21: every seed job is older than 21 days on 2026-12-03, so a real clock would show the offer immediately; the prototype has to simulate it.
- State is local (`doroboty.prototype.v1`, schema version 1, Zod). A reservation decision needs an additive, optional field to keep old saves and imports valid.

## Decisions (Tomasz, 2026-12-03)

1. **Placement:** dedicated screen `/app/oferty/:id/kolejna-rekrutacja` (B). Entry A: after „Kolejny etap” on the process sheet a notice with a link to the screen. Entry in „Moje oferty” stays until a decision. The overview card (C) is not built.
2. **Trigger:** the real one, the first application of a job moved to `continued` („Kolejny etap”). Under `?debug`: „Przygotuj scenariusz” (Marek Nowak at „Pierwsza rozmowa odbyta”) and „Symuluj 21. dzień”. The participant only clicks „Kolejny etap”.
3. **Frequency:** once per company (unit as in T3 and the Q2.2 repeat-purchase definition). After a decision the offer disappears for the other BrightLabs job too; „Zmień decyzję” stays.
4. **Copy:** verbatim from T3 (`bet-pack.md`, line 111): „Zarezerwuj kolejną rekrutację w DoRoboty. Krótką listę 3–5 osób wartych rozmowy dostaniesz w 2 dni od 30. zgłoszenia. Zaliczka 320 zł netto, bezzwrotna, zaliczana na poczet publikacji w ciągu 90 dni.” Buttons „Rezerwuję i płacę zaliczkę” and „Nie teraz”; after „Nie teraz” one question with „Nie mam kolejnej roli”, „Szukam innym kanałem”, „Kandydaci byli słabi”, „Inny powód”. No „[do ustalenia]” left on this screen; the skill recipe is updated.
5. **Status after the decision** in „Moje oferty” and on the overview, as a state (outline + icon + word), never a category colour.
6. **Detection:** all three (visible terms + confirmation checkbox, two moderator questions, local event log). The log is exportable to a JSON file and visible only under `?debug`.
7. **Decline:** after a decline the offer does not come back for the company; „Zmień decyzję” returns to the offer.

## Visual direction

Three mockups from the skill (A decision card, B „Za co płacisz”, C timeline). Tomasz chose **B**, with one change: in the card „Jeśli nie opublikujesz w ciągu 90 dni: zaliczka przepada” (the deadline sits next to „przepada”). Recorded in the skill recipe (`references/screens.md`, P9).

## Implementation

- Model (`model.ts`): `reservations` (optional for version-1 saves, default `[]`), one per company; validation of references, decision and reason. The single trigger rule `offerReservation` runs on the first application moved to `continued` and on the simulated day 21. Actions `reservation_day21`, `reservation_reserve`, `reservation_decline`, `reservation_reopen`, `reservation_prepare` (test scenario: application back to „Pierwsza rozmowa odbyta”, company offer cleared).
- Screen (`reservation.tsx`): route `/app/oferty/:id/kolejna-rekrutacja`, direction B, seven states, simulated save (700 ms), save error with retry keeping the user's choice, focus moved to each new state's heading or alert.
- Entry A: info alert with a link on the process sheet once the application is at „Kolejny etap” and the company offer waits for a decision. Entry in „Moje oferty” on the triggering job until a decision; afterwards a state badge there and on the overview.
- `?debug`: state switcher 1–7, „Przygotuj scenariusz”, „Symuluj 21. dzień”, „Następny zapis zakończy się błędem”, local event log (`doroboty.p9.events.v1`, outside the scenario state) with JSON export.
- Styles: `.dr-status`, `.dr-alert`, `.dr-fields`, `.dr-choice` and `.p9-*` in `src/app/miami.css`, from the skill tokens.

## Test scenario (moderator)

1. As Karolina Wiśniewska open `#/app/oferty/20000000-0000-4000-8000-000000000001/kolejna-rekrutacja?debug`, „Wyczyść” the log, „Przygotuj scenariusz”.
2. Task for the participant: „Zakończyłaś rozmowy na AI Product Manager. Marek Nowak przechodzi dalej. Zapisz to w panelu i zobacz, co proponuje portal. Zdecyduj.” Start on Kandydaci → Marek Nowak; the participant clicks „Kolejny etap”.
3. Expected result: the info alert appears; the participant opens the offer and either reserves (confirmation with the non-refundable checkbox → „Rezerwacja przyjęta”) or declines with a reason („Zapisaliśmy Twoją odpowiedź”). The state is visible in „Moje oferty” and on the overview.
4. After the task, without the screen: „Za co zapłaciłeś/zapłaciłaś 320 zł?” and „Co się stanie z zaliczką, jeśli nie opublikujesz kolejnej oferty?”. A wrong or unsure answer = the observation.
5. Export the log (JSON) to the session notes.

Simulated: payment, the shortlist (made by hand by the caretaker, not built), the clock (day 21), the save delay and save error. Real in the browser: the trigger on „Kolejny etap”, decisions and reasons saved in local state, the once-per-company rule, the event log. No AI is used on this path.

## Verification (2026-12-03, Node 22 sandbox)

- `format:check`, `lint`, `typecheck`, 31 unit tests (4 new for P9), `verify:packet`, `build`, 38 Chromium journeys (34 existing unchanged + 4 new in `tests/e2e/p9-reservation.spec.ts`: reservation path, decline/error/retry/log, all seven states at 1440 and 390 px with axe WCAG 2 A/AA on the offer).
- Skill checklist: `check_style.py` 0 errors; one visible primary per state; no horizontal overflow; cyan focus ring on every tab stop (25 at 1440, 24 at 390); category colours not used for states; payment labelled „Prototyp · płatność symulowana”.
- Screenshots of all seven states at 1440 and 390 px (debug panel hidden for the images) and the scenario steps.
