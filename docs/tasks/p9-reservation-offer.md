# P9: reservation offer for the next recruitment (recruiter path)

Status: decisions recorded; visual directions in review (no product code yet). Branch `p9-oferta-rezerwacji` from `design-system`.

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
