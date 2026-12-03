# Przepisy na trzy ekrany

Każdy przepis podaje: cel ekranu, układ (desktop ≥ 960 px i telefon), sekcje z komponentami, akcję główną i stany. Teksty w cudzysłowach to propozycje; fakty biznesowe bierz tylko z briefu zadania. Czego brief nie podaje, oznacz w interfejsie jako „[do ustalenia]” zamiast zgadywać.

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

**Kontekst (Supersprint `05-decyzja.md`, test T3 w `experiments/bet-pack.md`):** rekruter firmy, której rekrutacja w DoRoboty dochodzi do końca. Płatność jest symulowana (prototyp), krótką listę robi ręcznie opiekun.

**Tekst oferty (dosłownie z T3, nie zmieniaj):** „Zarezerwuj kolejną rekrutację w DoRoboty. Krótką listę 3–5 osób wartych rozmowy dostaniesz w 2 dni od 30. zgłoszenia. Zaliczka 320 zł netto, bezzwrotna, zaliczana na poczet publikacji w ciągu 90 dni.” Przyciski: „Rezerwuję i płacę zaliczkę” oraz „Nie teraz”. Po „Nie teraz” jedno pytanie z czterema odpowiedziami: „Nie mam kolejnej roli”, „Szukam innym kanałem”, „Kandydaci byli słabi”, „Inny powód”.

**Gdzie i kiedy (decyzje Tomasza, 3.12.2026):**

- Ekran: `/app/oferty/:id/kolejna-rekrutacja` w panelu pracodawcy.
- Wyzwalacz: pierwsza aplikacja danej oferty przeniesiona na „Kolejny etap”. Wtedy na karcie procesu pod potwierdzeniem etapu pojawia się `.dr-alert--info` z linkiem do ekranu. W „Moich ofertach” wiersz tej oferty ma wejście do ekranu, dopóki firma nie podejmie decyzji. 21. dzień od publikacji tylko symulowany (`?debug`).
- Częstotliwość: raz na firmę. Po decyzji (rezerwacja albo odmowa) oferta znika dla wszystkich ofert firmy; „Zmień decyzję” zostaje.
- Po decyzji: stan w „Moich ofertach” i na Przeglądzie jako `.dr-status` (obrys + ikona + słowo): sukces „Kolejna rekrutacja zarezerwowana” albo informacja „Odmowa zapisana”. Nigdy kolor kategorii.

**Pytanie, na które ekran ma odpowiedzieć w teście:** czy rekruter rozumie, za co płaci 320 zł i że zaliczka jest bezzwrotna, i czy umie podjąć decyzję. Każdy element, który tego nie wspiera, wyrzuć. Warunki zaliczki są zawsze widoczne w treści, nigdy schowane za linkiem.

**Kierunek wizualny: B „Za co płacisz”** (wybór Tomasza 3.12.2026 spośród trzech makiet: A karta decyzji, B za co płacisz, C oś czasu). Wdrożenie w forku: `src/features/prototype/reservation.tsx`, style `.p9-*` w `src/app/miami.css`.

**Układ:** max 1040 px, wyrównany do lewej, odstęp od nawigacji 40 px.

1. **Powrót:** link „Moje oferty”.
2. **Kontekst rekrutacji:** mono „Rekrutacja · <stanowisko>” + `.dr-status--info` „Kandydat na kolejnym etapie” (wyzwalacz „Kolejny etap”) albo „21 dni od publikacji” (symulowany 21. dzień). Odstęp 12 px.
3. **Tytuł:** `.dr-page-title` z pierwszym zdaniem T3 bez kropki: „Zarezerwuj kolejną rekrutację w DoRoboty”.
4. **Lead:** drugie zdanie T3 („Krótką listę 3–5 osób…”).
5. **Dwie kolumny** (`minmax(0, 1fr) 340px`, gap 40 px; poniżej 960 px jedna kolumna: najpierw lista, potem karta):
   - **Lewa, „Za co płacisz”** (`.dr-h2`): trzy ponumerowane, płaskie bloki (obrys 2 px `--dr-line-mid`, numer mono w cyjanie): 01 „Krótka lista 3–5 osób” (warte rozmowy przy kolejnej roli; listę przygotowuje opiekun), 02 „W 2 dni od 30. zgłoszenia”, 03 „Zaliczka idzie na publikację” (320 zł zaliczamy na poczet publikacji, jeśli opublikujesz ofertę w ciągu 90 dni). Lewa kolumna nie zmienia się między stanami.
   - **Prawa, karta oferty** (kontur cyjan, bez poświaty), nagłówek mono „Oferta · rezerwacja” + „Prototyp · płatność symulowana”. W stanie 1: kwota `.dr-num` „320 zł” + mono „netto · zaliczka”; pola: „Zaliczka” → trzecie zdanie T3 dosłownie; **„Jeśli nie opublikujesz w ciągu 90 dni” → „Zaliczka przepada (jest bezzwrotna)”** (termin stoi przy słowie „przepada”); akcje w kolumnie: główny „Rezerwuję i płacę zaliczkę” na pełną szerokość, wtórny „Nie teraz”.
6. **Pod siatką:** `.dr-small .dr-muted` „Listę przygotowuje Twój opiekun w DoRoboty.”

**Siedem stanów** (wszystkie w tym samym miejscu ekranu, bez przeładowania; zmieniaj zawartość karty, nie cały układ):

| #   | Stan                                                | Co widać w karcie                                                                                                                                                                                                                                                                                                                                                                                                                                                    | Fokus po zmianie                |
| --- | --------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------- |
| 1   | **Oferta** (domyślny)                               | Jak wyżej.                                                                                                                                                                                                                                                                                                                                                                                                                                                           | —                               |
| 2   | **Potwierdzenie** (po „Rezerwuję i płacę zaliczkę”) | Nagłówek kroku „Potwierdź rezerwację”, podsumowanie w `.dr-fields` (rezerwacja dla <firma>; płacisz teraz 320 zł netto zaliczki (symulacja); dostajesz krótką listę 3–5 osób w 2 dni od 30. zgłoszenia; jeśli nie opublikujesz w ciągu 90 dni: zaliczka przepada), `.dr-choice` z checkboxem „Rozumiem, że zaliczka jest bezzwrotna i zaliczana na poczet publikacji”, `--primary --lg` „Potwierdzam i płacę 320 zł” (disabled do zaznaczenia), `--tertiary` „Wróć”. | Nagłówek kroku.                 |
| 3   | **Wysyłanie**                                       | Ten sam przycisk z `aria-busy="true"` „Rezerwuję…”; reszta zablokowana.                                                                                                                                                                                                                                                                                                                                                                                              | Bez zmiany.                     |
| 4   | **Zarezerwowano**                                   | `.dr-alert--success` „Rezerwacja przyjęta” + „Krótką listę 3–5 osób wartych rozmowy dostaniesz w 2 dni od 30. zgłoszenia. Zaliczkę 320 zł zaliczymy na poczet publikacji w ciągu 90 dni.” + `.dr-status--success` „Zaliczka 320 zł (symulacja)”. Akcja `--secondary` „Wróć do rekrutacji”, `--tertiary` „Zmień decyzję”. Bez przycisku głównego.                                                                                                                     | Tytuł alertu (`tabindex="-1"`). |
| 5   | **Odmowa: wybór powodu** (po „Nie teraz”)           | `fieldset` `.dr-choice-group`, legenda `dr-h4` „Co zdecydowało?”, 4 karty wyboru jako przyciski: „Nie mam kolejnej roli”, „Szukam innym kanałem”, „Kandydaci byli słabi”, „Inny powód”. Kliknięcie w 1–3 od razu zapisuje (jedno kliknięcie), karta pokazuje spinner. „Inny powód” rozwija `.dr-textarea` (opcjonalne) + `--secondary` „Zapisz powód”. `--tertiary` „Jednak chcę zarezerwować” wraca do stanu 1.                                                     | Legenda.                        |
| 6   | **Odmowa zapisana**                                 | `.dr-alert--info` „Zapisaliśmy Twoją odpowiedź” + wybrany powód cytatem w mono + `--tertiary` „Zmień decyzję” (wraca do 1).                                                                                                                                                                                                                                                                                                                                          | Tytuł alertu.                   |
| 7   | **Błąd zapisu** (rezerwacji albo powodu)            | `.dr-alert--error` nad akcjami: „Nie udało się zapisać decyzji” + „Nic nie zostało pobrane. Spróbuj ponownie.” + `--secondary --sm` „Spróbuj ponownie”. Wybór użytkownika zostaje (zaznaczony powód, zaznaczony checkbox).                                                                                                                                                                                                                                           | Tytuł alertu (`role="alert"`).  |

**Panel `?debug`** (tylko z parametrem w adresie, w stopce strony, `.dr-mono`): „Podgląd stanu: 1 2 3 4 5 6 7” (przyciski `--tertiary --sm`), „Przygotuj scenariusz” (pierwsza aplikacja oferty na „Pierwsza rozmowa odbyta”), „Symuluj 21. dzień”, dziennik zdarzeń (pokazanie oferty, otwarcie potwierdzenia, „Wróć”, checkbox zaznaczony/odznaczony, rezerwacja, powód odmowy, tekst „Inny powód”, zmiana decyzji, z czasem) z eksportem do pliku JSON. Dziennik jest lokalny, bez sieci.

**Pytania moderatora po zadaniu (bez ekranu):** „Za co zapłaciłeś/zapłaciłaś 320 zł?” oraz „Co się stanie z zaliczką, jeśli nie opublikujesz kolejnej oferty?”. Błędna albo niepewna odpowiedź = obserwacja zmieniająca kierunek.

**Czego tu nie robić:** nie dodawaj licznika czasu, „ostatnich miejsc” ani innych nacisków. Nie koloruj odmowy na czerwono (to nie błąd). Nie pokazuj kolorów kategorii poza ewentualnym chipem roli w kontekście (pkt 1). Nie skracaj ani nie przeredagowuj tekstu T3.
