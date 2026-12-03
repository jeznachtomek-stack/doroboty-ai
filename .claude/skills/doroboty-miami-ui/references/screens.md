# Przepisy na trzy ekrany

Każdy przepis podaje: cel ekranu, układ (desktop ≥ 960 px i telefon), sekcje z komponentami, akcję główną i stany. Teksty w cudzysłowach to propozycje; fakty biznesowe bierz tylko z briefu zadania. Czego brief nie podaje (np. od czego liczymy 2 dni), oznacz w interfejsie jako „[do ustalenia]” zamiast zgadywać.

## Spis

1. Lista ofert
2. Szczegóły oferty
3. P9: oferta rezerwacji kolejnej rekrutacji (z 7 stanami)

---

## 1. Lista ofert

**Cel:** szybko przejrzeć oferty i wejść w jedną. Gęsty ekran, więc płaski: poświata i pochylenie tylko w tytule strony.

**Układ (desktop):** `.dr-nav` → `.dr-wrap` z odstępem górnym 40 px:

1. Nagłówek strony: `.dr-page-title` („Oferty pracy z AI”) + pod nim w 12 px odstępu `.dr-mono .dr-muted` z liczbą („128 ofert”).
2. Pasek filtrów (odstęp 24 px pod nagłówkiem): w jednym wierszu `.dr-search` (elastyczna szerokość, max 480 px), `.dr-seg` z kategoriami, po prawej `.dr-select` sortowania (Najnowsze / Najwyższe widełki). Gap 16 px; poniżej 960 px zawija się w kolumnę, segment na pełną szerokość.
3. Lista: kolumna `.dr-row`, gap 12 px, maksymalna szerokość 880 px (czytelna długość wiersza; reszta szerokości zostaje pusta, nie rozciągaj wierszy na 1280 px).
4. Pod listą: `.dr-btn--secondary` „Pokaż więcej ofert” + `.dr-mono .dr-muted` „Pokazano 20 z 128”.

**Wiersz oferty** (`.dr-row` z `data-cat`): chip kategorii + data dodania (mono micro) → tytuł `dr-h3` z `.dr-row-link` → firma (`dr-small dr-muted`) i widełki w obrysie 2 px `--dr-line-mid`, tekst ink, promień 4 px (nigdy różowe) → metadane z ikonami (lokalizacja, tryb, poziom). Opcjonalnie po prawej `.dr-btn--secondary .dr-btn--sm` „Zapisz” (z-index ponad linkiem).

**Telefon:** pasek filtrów w kolumnie, wiersze na pełną szerokość, padding wiersza 14/16.

**Akcja główna:** lista nie ma własnej. Jeśli to widok pracodawcy, główny jest przycisk w nawigacji („Wystaw ogłoszenie”); w treści wtedy żadnego `--primary`.

**Stany:**

| Stan          | Co widać                                                                                                                                         |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| Ładowanie     | 5 wierszy-skeletonów w kształcie wiersza; kontener `aria-busy="true"`, tekst dla czytnika „Ładuję oferty”. Filtry aktywne.                       |
| Brak wyników  | `.dr-empty`: „Brak ofert dla tych filtrów” + „Zmień kategorię albo wyczyść wyszukiwanie.” + `--tertiary` „Wyczyść filtry”.                       |
| Błąd pobrania | `.dr-alert--error` nad listą: „Nie udało się pobrać ofert” + `--secondary --sm` „Spróbuj ponownie”. Stare wyniki, jeśli są, zostają pod alertem. |
| Doładowanie   | Przycisk „Pokaż więcej ofert” z `aria-busy` („Ładuję…”).                                                                                         |

---

## 2. Szczegóły oferty

**Cel:** zrozumieć rolę i podjąć decyzję (aplikować / zapisać).

**Układ (desktop):** `.dr-nav` → `.dr-wrap`:

1. Powrót: `.dr-btn--tertiary` ze strzałką „Wszystkie oferty” (odstęp 24 px od nawigacji).
2. Nagłówek: chip kategorii → `.dr-page-title` z nazwą stanowiska (to jedyny tytuł z gradientem) → firma (`dr-h4`) → `.dr-row-meta` (lokalizacja, tryb, poziom, data). Odstępy 12 px.
3. Siatka `grid-template-columns: minmax(0, 8fr) minmax(280px, 4fr)`, gap 40 px, odstęp 32 px od nagłówka.
   - **Lewa kolumna:** sekcje z `.dr-h2` (O roli, Zadania, Umiejętności, Warunki), odstęp między sekcjami 40 px, nagłówek → treść 12 px. Treść: akapity 16/24 max 68 znaków albo `.dr-fields`. Opcjonalna sekcja Match Score (komponent 10 w `components.md`) z ramką „Czego Match Score nie mówi”.
   - **Prawa kolumna:** `.dr-card` z `data-cat`, `position: sticky; top: calc(var(--dr-nav-h) + 24px)`. Nagłówek karty: „Zbuduje · Build” + „Przykład”, jeśli dane są przykładowe. W treści: widełki jako `.dr-num .dr-num--flat` (40 px) z dopiskiem mono „netto / mies. · B2B”, `.dr-fields` z 3–4 polami, `.dr-btn--primary` „Aplikuj” na pełną szerokość, `.dr-btn--secondary` „Zapisz ofertę” na pełną szerokość, gap 12 px.
4. **Telefon:** jedna kolumna; karta akcji przechodzi pod nagłówek, a „Aplikuj” dodatkowo w przyklejonym pasku na dole ekranu (night-2, górna krawędź 2 px cyjan, padding 12/16).

**Stany:**

| Stan           | Co widać                                                                                                                                                                                                          |
| -------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Ładowanie      | Skeleton nagłówka (chip, tytuł 70%, linia meta) i trzech sekcji; karta akcji jako skeleton.                                                                                                                       |
| Oferta wygasła | `.dr-alert--warning` pod nagłówkiem: „Ta oferta wygasła 12.11.2026” + „Zobacz podobne oferty” (`--secondary --sm`). „Aplikuj” znika z karty (nie disabled), w jego miejscu badge `.dr-status--warning` „Wygasła”. |
| Zapisano       | Toast `.dr-toast--success` „Zapisano ofertę”; przycisk zmienia się na „Zapisana” (`--secondary`, `aria-pressed="true"`).                                                                                          |
| Nie znaleziono | `.dr-empty` w miejscu treści: „Nie ma takiej oferty” + `--secondary` „Wróć do listy”.                                                                                                                             |

---

## 3. P9: oferta rezerwacji kolejnej rekrutacji

**Kontekst (z Supersprintu, `05-decyzja.md`):** rekruter firmy, która kończy rekrutację w DoRoboty. Ekran pokazuje się po pierwszej decyzji „continue” albo 21. dnia od publikacji. Oferta: „Zarezerwuj kolejną rekrutację: krótką listę 3–5 osób dostaniesz w 2 dni”, zaliczka **320 zł netto**, bezzwrotna, zaliczana na poczet publikacji (`experiments/bet-pack.md`). Odmowa jednym kliknięciem z powodem: „nie mam kolejnej roli”, „szukam innym kanałem”, „kandydaci byli słabi”, „inny”. Płatność jest symulowana (prototyp), krótką listę robi ręcznie opiekun.

**Pytanie, na które ekran ma odpowiedzieć w teście:** czy rekruter rozumie, za co płaci 320 zł, i czy umie podjąć decyzję. Każdy element, który tego nie wspiera, wyrzuć.

**Układ:** ekran decyzji, więc jedna kolumna, max 720 px, wyrównana do lewej krawędzi `.dr-wrap` (desktop) albo na pełną szerokość (telefon). Odstęp od nawigacji 40 px.

1. **Kontekst rekrutacji:** `.dr-mono .dr-muted` „Rekrutacja · Inżynier/ka integracji LLM” + `.dr-status--info` „Zakończona” (to stan, więc obrys + ikona; nie sukces, tylko fakt). Odstęp 12 px.
2. **Tytuł:** `.dr-page-title` „Zarezerwuj kolejną rekrutację”.
3. **Obietnica:** `.dr-lead` „Krótką listę 3–5 osób wartych rozmowy dostaniesz w 2 dni.” + pod nim `.dr-mono .dr-muted` „Od kiedy liczymy 2 dni: [do ustalenia]”.
4. **Karta oferty** `.dr-card` (bez `data-cat`: oferta nie dotyczy kategorii), nagłówek karty „Oferta · rezerwacja” + po prawej „Prototyp · płatność symulowana”. W treści, w kolejności:
   - Kwota: `.dr-num` „320 zł” (gradient dozwolony, to duża liczba) + mono „netto · zaliczka”.
   - `.dr-fields`: „Co dostajesz” → krótka lista 3–5 osób; „Kiedy” → w 2 dni; „Zaliczka” → bezzwrotna, zaliczana na poczet publikacji; „Jeśli nie opublikujesz” → zaliczka przepada (jest bezzwrotna).
   - Akcje (gap 12 px, w wierszu na desktopie, w kolumnie na telefonie): `.dr-btn--primary .dr-btn--lg` „Zarezerwuj za 320 zł”, `.dr-btn--secondary` „Nie teraz”.
5. **Pod kartą:** `.dr-small .dr-muted` jednym zdaniem, kto robi listę („Listę przygotowuje Twój opiekun w DoRoboty.”).

**Siedem stanów** (wszystkie w tym samym miejscu ekranu, bez przeładowania; zmieniaj zawartość karty, nie cały układ):

| #   | Stan                                      | Co widać w karcie                                                                                                                                                                                                                                                                                                                                                                                                | Fokus po zmianie                |
| --- | ----------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------- |
| 1   | **Oferta** (domyślny)                     | Jak wyżej.                                                                                                                                                                                                                                                                                                                                                                                                       | —                               |
| 2   | **Potwierdzenie** (po „Zarezerwuj…”)      | Podsumowanie w `.dr-fields` (rola, kwota, termin), `.dr-choice` z checkboxem „Rozumiem, że zaliczka jest bezzwrotna i zaliczana na poczet publikacji”, `--primary --lg` „Potwierdzam rezerwację” (disabled do zaznaczenia), `--tertiary` „Wróć”.                                                                                                                                                                 | Nagłówek kroku.                 |
| 3   | **Wysyłanie**                             | Ten sam przycisk z `aria-busy="true"` „Rezerwuję…”; reszta zablokowana.                                                                                                                                                                                                                                                                                                                                          | Bez zmiany.                     |
| 4   | **Zarezerwowano**                         | `.dr-alert--success` „Rezerwacja przyjęta” + „Opiekun przygotuje krótką listę do 5.12.2026.” (data symulowana; kanał powiadomienia [do ustalenia]) + `.dr-status--success` „Zaliczka 320 zł (symulacja)”. Akcja `--secondary` „Wróć do rekrutacji”. Bez przycisku głównego.                                                                                                                                      | Tytuł alertu (`tabindex="-1"`). |
| 5   | **Odmowa: wybór powodu** (po „Nie teraz”) | `fieldset` `.dr-choice-group`, legenda `dr-h4` „Co zdecydowało?”, 4 karty wyboru jako przyciski: „Nie mam kolejnej roli”, „Szukam innym kanałem”, „Kandydaci byli słabi”, „Inny powód”. Kliknięcie w 1–3 od razu zapisuje (jedno kliknięcie), karta pokazuje spinner. „Inny powód” rozwija `.dr-textarea` (opcjonalne) + `--secondary` „Zapisz powód”. `--tertiary` „Jednak chcę zarezerwować” wraca do stanu 1. | Legenda.                        |
| 6   | **Odmowa zapisana**                       | `.dr-alert--info` „Zapisaliśmy Twoją odpowiedź” + wybrany powód cytatem w mono + `--tertiary` „Zmień decyzję” (wraca do 1).                                                                                                                                                                                                                                                                                      | Tytuł alertu.                   |
| 7   | **Błąd zapisu** (rezerwacji albo powodu)  | `.dr-alert--error` nad akcjami: „Nie udało się zapisać decyzji” + „Nic nie zostało pobrane. Spróbuj ponownie.” + `--secondary --sm` „Spróbuj ponownie”. Wybór użytkownika zostaje (zaznaczony powód, zaznaczony checkbox).                                                                                                                                                                                       | Tytuł alertu (`role="alert"`).  |

**Przełącznik stanów dla testu:** w prototypie dodaj w stopce strony mały panel `.dr-mono` „Podgląd stanu: 1 2 3 4 5 6 7” (przyciski `--tertiary --sm`), widoczny tylko z parametrem `?debug`. Ułatwia zrzuty i porównanie z landingiem.

**Czego tu nie robić:** nie dodawaj licznika czasu, „ostatnich miejsc” ani innych nacisków. Nie koloruj odmowy na czerwono (to nie błąd). Nie pokazuj kolorów kategorii poza ewentualnym chipem roli w kontekście (pkt 1).
