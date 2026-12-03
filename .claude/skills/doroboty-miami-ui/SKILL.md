---
name: doroboty-miami-ui
description: Buduje ekrany aplikacji DoRoboty.ai (job board) w stylu landingu „Noc w Miami ’86”, czyli w design systemie DoRoboty. Używaj zawsze, gdy zadanie dotyczy nowego lub poprawianego ekranu, widoku, komponentu albo makiety DoRoboty.ai (lista ofert, szczegóły oferty, ekran oferty rezerwacji P9, formularz, stany ładowania i błędu), także gdy pada tylko „w stylu DoRoboty”, „neonowy styl”, „jak landing”, „design system DoRoboty” albo prośba o audyt zgodności ekranu z tym stylem. Nie do zmian samego landingu.
---

# DoRoboty.ai: ekrany w stylu „Noc w Miami ’86”

Ten skill przenosi styl landingu DoRoboty.ai do ekranów aplikacji. Landing jest sceniczny (jedna myśl na ekran, wielkie nagłówki, neon), a aplikacja jest gęsta (listy, formularze). Dlatego ekspresja zostaje w kilku miejscach, a resztę tożsamości niosą kolory, ramki 2 px, promienie, etykiety mono i róż akcji.

**Źródło prawdy:** ten plik i `assets/tokens.css`, zbudowane z `DESIGN-EXTRACT.md` (pomiar kodu landingu, 3.12.2026). W forku `doroboty-ai` te same wartości są w `tokens.css` i `src/app/miami.css`. Jeśli trafisz na `DESIGN.md` landingu, jego §5–§8 są nieaktualne (rewizja 1, jasna paleta); nie bierz stamtąd wartości. Nie szukaj też starych wersji stylu w innych folderach: czytaj ten skill.

## Pliki skilla

| Plik                       | Kiedy czytać                                                                                                              |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| `assets/tokens.css`        | Zawsze. Wartości i gotowe klasy `.dr-*`. Skopiuj do projektu.                                                             |
| `references/components.md` | Przy budowie: markup przycisków, chipów, badge, alertów, wierszy, pól, ikon.                                              |
| `references/screens.md`    | Gdy budujesz listę ofert, szczegóły oferty albo ekran P9 (z 7 stanami).                                                   |
| `assets/landing-ref/*.png` | Przy weryfikacji: zrzuty landingu do porównania wizualnego.                                                               |
| `scripts/check_style.py`   | Po zbudowaniu: wyłapuje kolory i fonty spoza systemu, pochylenie i poświatę w złych miejscach, kolor kategorii jako stan. |
| `scripts/compare.mjs`      | Po zbudowaniu: zrzuty 1440 i 390 px + strona porównania z landingiem.                                                     |

## Przygotowanie projektu (raz)

**Fork `doroboty-ai` (React 19, Vite, Tailwind 4, Base UI): już przygotowany.** Nie kopiuj tam `assets/tokens.css`. Wartości z niego są wpisane w warstwę hosta:

- `tokens.css` w korzeniu repo: wartości Miami pod istniejącymi nazwami `--gui-*`, mostem shadcn (`--primary`, `--background`…), `--pp-*` oraz tokeny `--dr-*`. Nowy kolor, odstęp czy promień dodajesz tutaj, a nie w komponencie.
- `src/app/miami.css`: warstwa ekspresji (tytuł strony `main h1`, przycisk główny `.dr-primary`, znak, chipy kategorii `data-cat`, pasma Match Score).
- Fonty: `src/app/fonts/miami` (Archivo, Instrument Sans, JetBrains Mono), `@font-face` w `src/app/globals.css`.
- Komponenty: używaj istniejących (`src/components/ui`, `src/features`) i kompozycji Base UI `render`. Nie twórz równoległej biblioteki `.dr-*` w React. Odpowiedniki: `Button` domyślny = przycisk główny, `variant="outline"` = wtórny, `variant="link"` / `"ghost"` = trzeciorzędny; chip kategorii = element z `data-cat`; ikony z `lucide-react` (obrys 2, zaokrąglone końce, zgodne z ikonami z `components.md`).
- Docs repo (`CLAUDE.md`, `AGENTS.md`, `GUI.md`) wskazują ten skill. Poster People w `docs/design-system` to archiwum: obowiązuje dla struktury komponentów, tras, stanu i fokusu, nie dla wyglądu.

**Inny projekt albo makieta w czystym HTML:**

1. Sprawdź stos projektu (package.json, istniejące style). Nie dokładaj frameworka.
2. Skopiuj `assets/tokens.css` do projektu i podłącz globalnie. Jeśli projekt używa Tailwinda, zmapuj zmienne `--dr-*` w konfiguracji motywu (kolory, fonty, promienie) i używaj ich przez klasy narzędziowe; wartości muszą zostać te same.
3. Skopiuj fonty: z forka `src/app/fonts/miami/` albo z `landing-doroboty/assets/fonts/` (Archivo z osią szerokości 62–125%, Instrument Sans, JetBrains Mono). Bez nich Archivo spada na Arial Narrow i styl się rozpada.
4. Na korzeniu widoku daj klasę `dr-app` (tło, kolor tekstu, focus).

## Kolory: jak dobierać

Tło zawsze ciemne (`--dr-night` #120A2A), powierzchnie `--dr-night-2` #1D1240. Motywu jasnego nie ma.

| Rola          | Kolor                                                                 | Gdzie                                                                                                                                              |
| ------------- | --------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Akcja**     | róż `--dr-pink` #FF3EA5                                               | przycisk główny, podkreślenie linku akcji, gwiazdka pola wymaganego. Tekst na różu zawsze night (5,9:1); jasny tekst na różu ma 2,9:1, więc nigdy. |
| **Struktura** | cyjan `--dr-cyan` #2DE2FF                                             | kontur kart i kontrolek, focus, zaznaczona karta wyboru, informacja.                                                                               |
| **Tekst**     | `--dr-ink` #FFF0F7, `--dr-ink-2` #C9B8E8                              | ink: treść i etykiety formularza; ink-2: metadane, pomoc, źródła.                                                                                  |
| **Kategoria** | Build #FFE14D, Apply #3DFFA2, Lead #B07CFF                            | **tylko** wypełniony chip kategorii, pasek nagłówka karty roli, zaznaczony segment filtra, wypełnienie pasków Match Score. Tekst na nich night.    |
| **Stan**      | sukces #8CCB4D, ostrzeżenie #FF9F43, błąd #FF6B5B, informacja = cyjan | badge, alert, toast, błąd pola. Wszystkie ≥ 6:1 na #1D1240.                                                                                        |

Dlaczego tak ostro: kolory kategorii są jasne i nasycone, więc zieleń Apply łatwo pomylić z „sukcesem”, a żółć Build z „uwagą”. Rozdzielamy je dwa razy: osobnym odcieniem i **formą**. Kategoria to zawsze wypełniony prostokąt bez ikony; stan to zawsze obrys + ikona + słowo, nigdy sam kolor. Kto nie rozróżnia kolorów, i tak przeczyta słowo.

**Widełki płacowe to fakt, nie akcja: nigdy różowe** (róż zostaje tylko dla akcji). Na liście: obrys 2 px `--dr-line-mid`, tekst ink (15,7:1 na night-2), promień 4 px, cyfry tabelaryczne. W karcie szczegółów: duża liczba `.dr-num--flat` (Archivo 900, szerokość 70%, ink, bez tła i bez gradientu), w jednej linii.

Nie wprowadzaj nowych kolorów. Przezroczystości bierz z tokenów (`--dr-line`, `--dr-line-mid`, `--dr-line-soft`, `--dr-*-bg`). Gradient `--dr-sunset` tylko w tytule strony, dużej liczbie i znaku.

## Typografia

| Rola                          | Klasa            | Wartości                                                                                                             |
| ----------------------------- | ---------------- | -------------------------------------------------------------------------------------------------------------------- |
| Tytuł strony (jeden na widok) | `.dr-page-title` | Archivo 900, wersaliki, `clamp(30px, 3vw, 40px)`, szerokość 82%, pochylenie −7°, gradient, cień 2 px deep + 4 px róż |
| Sekcja                        | `.dr-h2`         | Archivo 900, wersaliki, 24 px, szerokość 78%                                                                         |
| Tytuł karty / oferty          | `.dr-h3`         | Archivo 800, 20 px, szerokość 85% (jak tytuł karty na landingu)                                                      |
| Podsekcja                     | `.dr-h4`         | Archivo 800, 17 px                                                                                                   |
| Lead                          | `.dr-lead`       | Instrument Sans 18/27                                                                                                |
| Tekst                         | `.dr-app`        | Instrument Sans 16/24 (landing 17; aplikacja gęstsza)                                                                |
| Mały tekst                    | `.dr-small`      | 14/21                                                                                                                |
| Metadane, etykiety            | `.dr-mono`       | JetBrains Mono 12 px, wersaliki, odstęp .06em; `--micro` 11 px                                                       |
| Duża liczba                   | `.dr-num`        | Archivo 900, szerokość 70%, `clamp(40px, 5vw, 64px)`, gradient; `--flat` bez gradientu                               |

Mono wersalikami znaczy „metadane”, nie treść: daty, etykiety pól, liczniki, „Przykład”, „Prototyp”. Neon (Yellowtail) w aplikacji nie występuje; to głos landingu.

## Układ treści

- **Kontener:** `.dr-wrap` = `min(100vw − 2·gut, 1280px)`, gut 24 px (telefon 16 px). Nawigacja `.dr-nav` 64 px (telefon 56) jak na landingu, bez HUD.
- **Kolejność w widoku:** kontekst (powrót / mono nad tytułem) → tytuł strony → lead lub metadane → treść → akcje. Akcja główna na końcu bloku decyzji, nie w nagłówku strony.
- **Rytm odstępów** (skala `--dr-s-*`: 4, 8, 12, 16, 20, 24, 32, 40, 48, 64): etykieta → pole 8; między polami 20; nagłówek sekcji → treść 12; między sekcjami 40; padding karty 20 (telefon 16); padding wiersza 16/20; od nawigacji do treści 40.
- **Szerokość czytania:** akapit max ~68 znaków; lista ofert max 880 px; ekran decyzji (P9) max 720 px.
- **Siatki:** szczegóły `8fr / 4fr` (gap 40); poniżej 960 px wszystko w jednej kolumnie. Akcje na telefonie w kolumnie, przycisk główny na pełną szerokość.
- **Bez ilustracji:** w aplikacji nie ma rysowanych postaci, zdjęć dekoracyjnych ani tła ze słońcem i palmami. Nagłówek strony domyka się sam: od 1100 px tytuł po lewej, lead i akcje po prawej (dwie kolumny, wyrównane do dołu); poniżej jedna kolumna. Nie zostawiaj pustej kolumny po usuniętej grafice.
- **Gęstość:** jeden obiekt z konturem cyjan na widok (karta akcji / oferty). Elementy powtarzane (wiersze) mają spokojny obrys `--dr-line-mid`, cyjan dopiero na hover/focus. Ilustracji tła (słońce, palmy, siatka) w aplikacji nie ma.

## Przyciski

| Wariant                           | Wygląd                                                                                                                                   | Reguła                                                   |
| --------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------- |
| Główny `.dr-btn--primary`         | róż, tekst night, obwódka #FFE3F2, pigułka, **pochylenie −6° i poświata** (jak CTA landingu), Archivo 800 wersaliki 15 px (`--lg` 18 px) | Jeden widoczny w widoku. To jedyny przycisk z ekspresją. |
| Wtórny `.dr-btn--secondary`       | płaski, night-2, kontur 2 px cyjan, tekst ink                                                                                            | Akcje równoległe i każda akcja w powtarzanym elemencie.  |
| Trzeciorzędny `.dr-btn--tertiary` | tekst ink z różowym podkreśleniem 2 px                                                                                                   | Powrót, „Wyczyść filtry”, „Zmień decyzję”.               |

Wszystkie: min. 44 px wysokości (`--sm` 36 px tylko w nawigacji i wierszach), pigułka 999 px, przejście 0,15 s `cubic-bezier(.2,.8,.2,1)`. Stany do zbudowania zawsze: hover, active, focus (pierścień cyjan 3 px + odstęp 3 px), disabled (opacity .45, bez poświaty i pochylenia), ładowanie (`aria-busy`, spinner, tekst czynności: „Rezerwuję…”). Dwa przyciski obok siebie nigdy nie są oba główne.

## Ekspresja: gdzie wolno

Pochylenie, gradient zachodu i poświata **tylko** w: tytule strony, dużej liczbie, przycisku głównym, znaku w nawigacji. Poza tym płasko: listy, formularze, karty, chipy, alerty bez pochylenia i bez poświat. Jedyny „blask” w gęstym UI to pierścień fokusu. Powód: na landingu ekspresja działa, bo jest jej mało na ekranie; w liście 20 świecących wierszy zamienia się w szum i przykrywa treść.

## Teksty

Po polsku, w drugiej osobie, krótko. Etykiety przycisków to czynności („Zarezerwuj za 320 zł”, nie „OK”). Komunikat błędu mówi, co się stało i co zrobić, bez „Ups!”. Uczciwość jak na landingu: dane przykładowe oznaczaj mono „Przykład”, symulacje „Prototyp · płatność symulowana”. Czego brief nie ustala (np. od czego liczymy 2 dni), wpisz jako „[do ustalenia]”, nie wymyślaj.

## Dostępność

Kontrast tekstu ≥ 4,5:1 (paleta to spełnia, jeśli trzymasz się ról). Widoczny focus na wszystkim, kolejność tabulacji zgodna z wizualną. Stan zawsze tekstem, nie kolorem. Po zmianie stanu (wynik akcji, błąd) przenieś fokus na tytuł komunikatu albo użyj `role="status"` / `role="alert"`. `prefers-reduced-motion`: bez skeletonowej animacji i przejść (tokens.css to robi).

## Jak zbudować ekran

1. Przeczytaj brief zadania i odpowiedni przepis z `references/screens.md`. Wypisz stany, które ekran musi mieć.
2. Zbuduj z klas `tokens.css` i markupu z `references/components.md`. Nowy komponent tylko, gdy żadnego nie da się użyć; wtedy złóż go z istniejących tokenów i dopisz do `components.md`.
3. Zbuduj **wszystkie** stany z przepisu, nie tylko domyślny. Daj sposób, żeby je obejrzeć (np. `?debug` z przełącznikiem stanów).
4. Przejdź checklistę poniżej. Dopiero potem raportuj „gotowe”.

## Checklista weryfikacji (z porównaniem wizualnym)

Uruchom i przejdź po kolei. Każdy punkt sprawdzasz na zrzucie albo w kodzie, nie z pamięci.

**A. Automatycznie**

- [ ] `python3 <skill>/scripts/check_style.py <pliki ekranu>`: 0 błędów; każde ostrzeżenie wyjaśnione.
- [ ] `node <skill>/scripts/compare.mjs <url> <folder> <nazwa>`: zrzuty 1440×900 i 390×844, 0 błędów konsoli, w liście fontów są Archivo, Instrument Sans i JetBrains Mono. Bez Playwrighta zrób te zrzuty w przeglądarce.

**B. Porównanie z landingiem** (otwórz `<nazwa>-porownanie.html` albo obejrzyj zrzuty obok `assets/landing-ref/*.png`)

- [ ] To samo tło i ta sama temperatura koloru (głęboki fiolet, nie granat, nie czerń).
- [ ] Tytuł strony wygląda jak nagłówek landingu w mniejszej skali: ten sam krój, zwężenie, pochylenie, gradient, różowy cień.
- [ ] Przycisk główny wygląda jak „Wystaw ogłoszenie” z landingu (róż, jasna obwódka, poświata, pochylenie).
- [ ] Karty i pola mają ramki 2 px i promień 6 px jak karta ogłoszenia na landingu; nagłówek karty to pasek mono.
- [ ] Etykiety mono mają ten sam rozmiar i odstępy co „Zadania / Umiejętności” na karcie landingu.
- [ ] Nawigacja jest identyczna z landingiem (znak, róż na dolnej krawędzi), poza HUD.
- [ ] Ekran nie wygląda „bardziej neonowo” niż landing: poświata tylko w dozwolonych miejscach.

**C. Reguły**

- [ ] Jeden widoczny przycisk główny w każdym stanie.
- [ ] Kolor kategorii tylko jako znacznik kategorii; żaden stan nie jest zielony/żółty/fioletowy z palety kategorii.
- [ ] Róż tylko na akcji: widełki, chipy, tła kart i wierszy nie są różowe. Brak ilustracji i pustych kolumn po nich.
- [ ] Każdy stan (sukces, ostrzeżenie, błąd, informacja) ma ikonę + słowo + obrys.
- [ ] Listy, formularze, karty: bez pochylenia i poświaty.
- [ ] Odstępy z skali `--dr-s-*`; szerokości czytania zachowane.
- [ ] Wszystkie stany z przepisu zbudowane i obejrzane na zrzucie (desktop i telefon).
- [ ] Tekst czytelny na zrzucie 390 px (nic nie ucięte, brak poziomego przewijania).
- [ ] Focus widoczny na każdym elemencie interaktywnym (przejdź Tabem).

**D. Po poprawce:** zmiana wartości stylu (np. „karty za ciasne”) trafia do `tokens.css` albo do reguł tego pliku, a potem sprawdzasz pozostałe ekrany, czy dalej pasują. Poprawka tylko w jednym ekranie to dług.

## Czego nie robić

- Nie używaj jasnego tła, białych kart ani szarości spoza palety.
- Nie dodawaj fontów, ikon o innej grubości kreski niż 2 (lucide-react jest zgodny), gradientów poza `--dr-sunset`, cieni „material”.
- Nie pochylaj i nie podświetlaj pól, wierszy, chipów, alertów.
- Nie używaj koloru kategorii jako stanu ani koloru stanu bez ikony i słowa.
- Nie przenoś do aplikacji elementów opowieści landingu: HUD misji, gwiazdki „Poziom poszukiwań”, neon Yellowtail, słońce i palmy.
- Nie wstawiaj ilustracji (w tym postaci z archiwalnego Poster People) i nie koloruj widełek płacowych na różowo.
- Nie raportuj „gotowe” bez punktu B checklisty.

## Jak uruchomić przy następnym zadaniu

Skill jest w dwóch miejscach, z tą samą zawartością:

- **Na Twoim koncie:** zainstalowany przyciskiem „Save skill” na karcie paczki `doroboty-miami-ui.skill` w Cowork. Działa w każdej rozmowie, bez względu na folder.
- **W projekcie:** kopia w `doroboty-ai/.claude/skills/doroboty-miami-ui/` (w forku aplikacji). Sesja otwarta w `doroboty-ai` widzi ją sama, a skill trafia do repozytorium razem z kodem ekranów.

Jak go użyć:

- **Automatycznie:** wystarczy opisać zadanie, np. „Zbuduj ekran listy ofert w stylu DoRoboty” albo „Zrób ekran oferty rezerwacji P9 ze wszystkimi stanami”. Opis skilla pasuje do takich próśb, więc Claude go załaduje.
- **Na pewno:** napisz wprost „Użyj skilla doroboty-miami-ui” albo wpisz `/doroboty-miami-ui` i zadanie.
- **W forku aplikacji:** w `CLAUDE.md` projektu jest (albo dopisz) linia: „Każdy ekran i komponent buduj skillem `doroboty-miami-ui` z `.claude/skills/` (design system DoRoboty, styl landingu). Przed zgłoszeniem przejdź jego checklistę z porównaniem wizualnym.” Wtedy nie trzeba o nim pamiętać.
- **Sprawdzenie, czy działa:** zapytaj „Jakie masz skille do ekranów DoRoboty?”. Na liście powinien być `doroboty-miami-ui`.
- **Aktualizacja:** po turze poprawek powiedz „Zaktualizuj skill doroboty-miami-ui o tę zmianę” i wskaż, co poprawiłeś (np. „padding kart 24 zamiast 20”). Claude zmienia kopię w projekcie i przygotowuje nową paczkę; zapisz ją przez „Save skill”, żeby wersja na koncie była taka sama jak w projekcie. Potem sprawdź pozostałe ekrany.
