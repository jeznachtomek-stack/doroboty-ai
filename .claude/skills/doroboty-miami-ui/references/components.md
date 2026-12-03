# Komponenty: markup i reguły

Klasy pochodzą z `assets/tokens.css`. Jeśli projekt ma własny system komponentów (React, Tailwind), przenieś te same wartości do jego komponentów; nie wymyślaj nowych.

## Spis

1. Ikony
2. Przyciski
3. Chip kategorii a badge stanu
4. Alert i toast
5. Karta i wiersz listy
6. Lista pól (dl)
7. Formularz: pole, wyszukiwarka, karta wyboru
8. Przełącznik segmentowy
9. Ładowanie i stan pusty
10. Match Score (z landingu)
11. Nawigacja

## 1. Ikony

Landing nie ma systemu ikon. W aplikacji używaj tych inline SVG: obrys 2 px, `currentColor`, siatka 24, zaokrąglone końce. Rozmiary: 14 px w badge, 16 px w metadanych i błędzie pola, 20 px w toaście, 24 px w alercie. Ikona dekoracyjna dostaje `aria-hidden="true"`; znaczenie zawsze niesie tekst obok.

```html
<!-- sukces -->
<svg
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
  aria-hidden="true"
>
  <circle cx="12" cy="12" r="9" />
  <path d="m8 12.5 2.5 2.5L16 9.5" />
</svg>
<!-- błąd -->
<svg
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
  aria-hidden="true"
>
  <path d="M8.5 3h7L21 8.5v7L15.5 21h-7L3 15.5v-7z" />
  <path d="M12 8v5" />
  <path d="M12 16.5v.01" />
</svg>
<!-- ostrzeżenie -->
<svg
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
  aria-hidden="true"
>
  <path d="M12 3 2.5 20h19z" />
  <path d="M12 10v4" />
  <path d="M12 17v.01" />
</svg>
<!-- informacja -->
<svg
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
  aria-hidden="true"
>
  <circle cx="12" cy="12" r="9" />
  <path d="M12 11v5" />
  <path d="M12 7.5v.01" />
</svg>
<!-- szukaj -->
<svg
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  aria-hidden="true"
>
  <circle cx="11" cy="11" r="6.5" />
  <path d="m16 16 4.5 4.5" />
</svg>
<!-- lokalizacja -->
<svg
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
  aria-hidden="true"
>
  <path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z" />
  <circle cx="12" cy="9.5" r="2.5" />
</svg>
<!-- czas / data -->
<svg
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  aria-hidden="true"
>
  <circle cx="12" cy="12" r="9" />
  <path d="M12 7v5l3 2" />
</svg>
<!-- tryb pracy (dom/biuro) -->
<svg
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
  aria-hidden="true"
>
  <path d="M3 11 12 4l9 7" />
  <path d="M5 10v10h14V10" />
</svg>
<!-- pieniądze -->
<svg
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
  aria-hidden="true"
>
  <rect x="3" y="6" width="18" height="12" rx="2" />
  <circle cx="12" cy="12" r="2.5" />
</svg>
<!-- strzałka w lewo (powrót) -->
<svg
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
  aria-hidden="true"
>
  <path d="M19 12H5" />
  <path d="m11 6-6 6 6 6" />
</svg>
```

## 2. Przyciski

| Wariant                    | Kiedy                                                                                                                               | Wygląd                                                                                                                                  |
| -------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| `dr-btn dr-btn--primary`   | **Jedna** główna akcja widoku (Aplikuj, Zarezerwuj, Wystaw ogłoszenie). Także na liście ofert, jeśli ekran ma akcję główną.         | Róż, tekst night, obwódka `#FFE3F2`, pigułka, pochylenie −6°, poświata. Rozmiar `--lg` tylko na ekranie decyzji (P9) i w nawigacji nie. |
| `dr-btn dr-btn--secondary` | Akcje równoległe (Zapisz ofertę, Nie teraz, Pokaż więcej, Spróbuj ponownie). Każdy przycisk w powtarzanym elemencie (wiersz listy). | Płaski: night-2, kontur 2 px cyjan, tekst ink.                                                                                          |
| `dr-btn dr-btn--tertiary`  | Akcje pomocnicze (Wyczyść filtry, Zmień decyzję, Wróć).                                                                             | Tekst z różowym podkreśleniem 2 px.                                                                                                     |
| `dr-btn--sm`               | Nawigacja, wiersz listy.                                                                                                            | 36 px wysokości, 13 px.                                                                                                                 |

Stany (każdy wariant): hover, active, focus (globalny pierścień cyjan), `disabled` (opacity .45, bez poświaty i pochylenia), ładowanie (`aria-busy="true"`: spinner przed tekstem, tekst zmienia się na czynność, np. „Rezerwuję…”).

```html
<button class="dr-btn dr-btn--primary dr-btn--lg" type="submit">Rezerwuję i płacę zaliczkę</button>
<button class="dr-btn dr-btn--primary dr-btn--lg" type="submit" aria-busy="true">Rezerwuję…</button>
<button class="dr-btn dr-btn--secondary" type="button">Nie teraz</button>
<button class="dr-btn dr-btn--tertiary" type="button">Zmień decyzję</button>
```

Etykieta przycisku to czasownik w drugiej osobie lub bezokolicznik, wersalikami przez CSS (pisz w HTML zwykłą wielkością liter).

## 3. Chip kategorii a badge stanu

To dwie różne formy i nie wolno ich mieszać:

|        | Chip kategorii                                           | Badge stanu                                                                        |
| ------ | -------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| Znaczy | Build / Apply / Lead                                     | sukces / ostrzeżenie / błąd / informacja                                           |
| Forma  | **wypełniony** kolorem kategorii, tekst night, bez ikony | **obrys** 2 px w kolorze stanu, **ikona + tekst** w tym kolorze, tło przezroczyste |
| Kolory | `--dr-build`, `--dr-apply`, `--dr-lead`                  | `--dr-success`, `--dr-warning`, `--dr-error`, `--dr-cyan`                          |

```html
<span class="dr-chip" data-cat="apply">Wdroży · Apply</span>
<span class="dr-chip dr-chip--neutral">Zdalnie</span>

<span class="dr-status dr-status--success"><svg …sukces… />Zarezerwowano</span>
<span class="dr-status dr-status--warning"><svg …ostrzeżenie… />Wygasa za 3 dni</span>
<span class="dr-status dr-status--error"><svg …błąd… />Nie zapisano</span>
```

Kolor kategorii nigdy nie oznacza stanu (zielony Apply ≠ „aktywne”, żółty Build ≠ „uwaga”). Kolor stanu nigdy nie występuje bez ikony i słowa.

## 4. Alert i toast

Alert to komunikat w treści strony (wynik akcji, błąd zapisu, ważna informacja). Toast tylko potwierdza krótką akcję w tle i znika po ~4 s; błąd, który wymaga reakcji, pokazuj alertem, nie toastem.

```html
<div class="dr-alert dr-alert--error" role="alert">
  <svg …błąd… />
  <p class="dr-alert-title">Nie udało się zapisać rezerwacji</p>
  <p class="dr-alert-body">
    Twoja decyzja nie została zapisana. Sprawdź połączenie i spróbuj ponownie.
  </p>
  <div class="dr-alert-actions">
    <button class="dr-btn dr-btn--secondary dr-btn--sm">Spróbuj ponownie</button>
  </div>
</div>

<div class="dr-alert dr-alert--success" role="status">…</div>
<div class="dr-toast dr-toast--success" role="status"><svg …sukces… />Zapisano ofertę</div>
```

Tytuł alertu mówi, co się stało; treść mówi, co z tym zrobić. Bez „Ups!” i bez wykrzykników.

## 5. Karta i wiersz listy

- **`.dr-card`**: obiekt, na którym się działa, występujący pojedynczo (oferta P9, panel boczny szczegółów). Kontur 2 px cyjan, night-2, promień 6, **bez poświaty**. Nagłówek `.dr-card-head` to pasek mono 11 px: w kolorze kategorii (tekst night), gdy karta dotyczy roli z kategorią (`data-cat` na karcie), inaczej night-3 z tekstem ink.
- **`.dr-row`**: element powtarzany (oferta na liście). Kontur 2 px `--dr-line-mid`, na hover i focus cyjan. Cały wiersz klikalny przez `.dr-row-link` w tytule (jeden link, nie zagnieżdżone linki). Przyciski w wierszu tylko wtórne `--sm`, z `position: relative; z-index: 1`, żeby były nad nakładką linku.

```html
<article class="dr-row" data-cat="build">
  <div class="dr-row-top">
    <span class="dr-chip" data-cat="build">Zbuduje · Build</span>
    <span class="dr-mono dr-mono--micro dr-muted">Dodano 2 dni temu</span>
  </div>
  <h3 class="dr-h3"><a class="dr-row-link" href="/oferty/123">Inżynier/ka integracji LLM</a></h3>
  <p class="dr-small dr-muted">Fintech Nova · 18–24 tys. zł netto (B2B)</p>
  <div class="dr-row-meta">
    <span><svg …lokalizacja… />Warszawa</span><span><svg …tryb… />Zdalnie</span
    ><span><svg …czas… />3+ lata</span>
  </div>
</article>
```

## 6. Lista pól (dl)

Z landingu (`.fields`): etykieta mono 11 px ink-2, wartość 15 px, linia włosowa między wierszami. Na telefonie etykieta nad wartością.

```html
<dl class="dr-fields">
  <div>
    <dt>Zadania</dt>
    <dd>Łączysz modele językowe z systemami firmy przez API…</dd>
  </div>
  <div>
    <dt>Umiejętności</dt>
    <dd>Python, API, RAG, ewaluacja modeli</dd>
  </div>
</dl>
```

## 7. Formularz

- Etykieta: mono 12 px wersaliki, ink (nie ink-2: etykiety formularza muszą być czytelne). Wymagane: różowa gwiazdka `.dr-req` i `aria-required`.
- Pole: tło night (ciemniejsze od karty, żeby było widać, gdzie się pisze), obrys 2 px `--dr-line`, promień 6, min. 44 px. Hover ink, focus cyjan + globalny pierścień, błąd obrys `--dr-error` + `.dr-field-error` z ikoną i tekstem, `aria-invalid="true"` i `aria-describedby`.
- Odstęp etykieta → pole 8 px; między polami 20 px; między grupami 32 px.
- **Karta wyboru `.dr-choice`** zamiast małych radiobuttonów, gdy wybór jest decyzją (powody odmowy w P9). Zaznaczona: obrys cyjan + lekkie tło. Grupa w `fieldset` z `legend`.

```html
<div class="dr-field">
  <label class="dr-label" for="note"
    >Dodaj kilka słów <span class="dr-muted">(opcjonalnie)</span></label
  >
  <textarea class="dr-textarea" id="note" aria-describedby="note-help"></textarea>
  <p class="dr-help" id="note-help">Np. „rekrutujemy przez agencję”.</p>
</div>

<fieldset class="dr-choice-group">
  <legend class="dr-label">Dlaczego nie teraz?</legend>
  <label class="dr-choice"
    ><input type="radio" name="reason" value="no-role" /> Nie mam kolejnej roli</label
  >
  <label class="dr-choice"
    ><input type="radio" name="reason" value="other-channel" /> Szukam innym kanałem</label
  >
</fieldset>

<div class="dr-search">
  <svg …szukaj… /><input
    class="dr-input"
    type="search"
    placeholder="Stanowisko, umiejętność, firma"
    aria-label="Szukaj ofert"
  />
</div>
```

## 8. Przełącznik segmentowy

Płaska wersja zakładek z landingu (bez poświaty). Filtr kategorii na liście: „Wszystkie / Zbuduje / Wdroży / Pokieruje”. Zaznaczony segment ma tło `--c` (kolor kategorii) albo cyjan dla „Wszystkie”, tekst night, obwódkę ink. Dla filtra: `aria-pressed`; dla prawdziwych zakładek: `role="tablist"` + strzałki.

```html
<div class="dr-seg" role="group" aria-label="Kategoria">
  <button class="dr-seg-btn" aria-pressed="true">Wszystkie</button>
  <button class="dr-seg-btn" data-cat="build" aria-pressed="false">zbuduje</button>
  <button class="dr-seg-btn" data-cat="apply" aria-pressed="false">wdroży</button>
  <button class="dr-seg-btn" data-cat="lead" aria-pressed="false">pokieruje</button>
</div>
```

## 9. Ładowanie i stan pusty

- **Skeleton** w kształcie docelowej treści (wiersz listy: chip, tytuł 60%, dwie linie metadanych). Kontener z `aria-busy="true"` i tekstem dla czytnika („Ładuję oferty”).
- **Spinner** tylko w przycisku (`aria-busy`) i dla akcji krótszych niż ~2 s bez znanego kształtu treści.
- **Stan pusty** `.dr-empty`: przerywany obrys, nagłówek `dr-h3` mówi, co się stało, tekst mówi, co zrobić, jedna akcja wtórna lub trzeciorzędna. Bez ilustracji.

```html
<div class="dr-row" aria-hidden="true">
  <span class="dr-skeleton" style="width:96px;height:20px"></span>
  <span class="dr-skeleton dr-skeleton--title"></span>
  <span class="dr-skeleton dr-skeleton--line" style="width:40%"></span>
</div>

<div class="dr-empty">
  <h3 class="dr-h3">Brak ofert dla tych filtrów</h3>
  <p class="dr-muted">Zmień kategorię albo wyczyść wyszukiwanie.</p>
  <button class="dr-btn dr-btn--tertiary">Wyczyść filtry</button>
</div>
```

## 10. Match Score (z landingu, płasko)

Na szczegółach oferty (widok kandydata lub rekrutera) pokazuj wynik jako liczbę `.dr-num` (gradient dozwolony, to duża liczba) + cztery wiersze: etykieta mono z wagą, pasek 2 px obrysu `--dr-line`, wypełnienie w kolorze kategorii **bez poświaty**, liczba Archivo 900. Pod spodem zawsze ramka „Czego Match Score nie mówi” jako `.dr-alert--info`. Wagi: Umiejętności 35%, Zadania 30%, Poziom 20%, Warunki 15%.

## 11. Nawigacja

`.dr-nav` z landingu: znak + linki mono 12 px + jeden przycisk po prawej (`dr-btn--primary dr-btn--sm` tylko, jeśli to główna akcja serwisu i na stronie nie ma innej głównej; inaczej `--secondary --sm`). Bieżąca strona: `aria-current="page"` (podkreślenie cyjan). Bez HUD i gwiazdek „Poziom poszukiwań”: to element opowieści landingu.
