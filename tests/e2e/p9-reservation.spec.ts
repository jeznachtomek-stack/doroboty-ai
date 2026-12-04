import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { readFile } from "node:fs/promises";

const JOB = "20000000-0000-4000-8000-000000000001";
const OTHER_JOB = "20000000-0000-4000-8000-000000000004";
const OFFER = `/#/app/oferty/${JOB}/kolejna-rekrutacja`;
const PROMISE = "Krótką listę 3–5 osób wartych rozmowy dostaniesz w 2 dni od 30. zgłoszenia.";
const DEPOSIT = "Zaliczka 320 zł netto, bezzwrotna, zaliczana na poczet publikacji w ciągu 90 dni.";

async function asKarolina(page: Page) {
  await page.goto("/#/auth/sign-in");
  await page.getByRole("button", { name: "Wejdź jako Karolina Wiśniewska", exact: true }).click();
}
async function visiblePrimaries(page: Page) {
  return page.locator("main .dr-primary:visible").count();
}
async function noOverflow(page: Page) {
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
}

test("P9: the first „Kolejny etap” leads to the offer and a recorded reservation", async ({
  page,
}) => {
  await asKarolina(page);
  await page.goto("/#/app/kandydaci/application-example");
  for (const stage of ["W przeglądzie", "Zaproszenie na rozmowę", "Pierwsza rozmowa odbyta"])
    await page.getByRole("button", { name: stage, exact: true }).click();
  await expect(page.getByText("Pierwszy kandydat jest na kolejnym etapie")).toHaveCount(0);
  await page.getByRole("button", { name: "Kolejny etap", exact: true }).click();
  await expect(page.getByText("Pierwszy kandydat jest na kolejnym etapie")).toBeVisible();

  await page.goto("/#/app/oferty");
  const entries = page.getByRole("link", { name: "Zobacz ofertę kolejnej rekrutacji" });
  await expect(entries).toHaveCount(1);
  await page.goto("/#/app/kandydaci/application-example");
  await page.getByRole("link", { name: "Zobacz ofertę kolejnej rekrutacji" }).click();
  await expect(page).toHaveURL(new RegExp(`/app/oferty/${JOB}/kolejna-rekrutacja$`));

  await expect(
    page.getByRole("heading", { level: 1, name: "Zarezerwuj kolejną rekrutację w DoRoboty" }),
  ).toBeVisible();
  await expect(page.getByText(PROMISE, { exact: true })).toBeVisible();
  await expect(page.getByText(DEPOSIT, { exact: true })).toBeVisible();
  await expect(page.getByText("Prototyp · płatność symulowana")).toBeVisible();
  await expect(page.getByText("Jeśli nie opublikujesz w ciągu 90 dni")).toBeVisible();
  await expect(page.getByText("Kandydat na kolejnym etapie")).toBeVisible();
  await expect(page.getByLabel("Panel moderatora (debug)")).toHaveCount(0);
  expect(await visiblePrimaries(page)).toBe(1);

  await page.getByRole("button", { name: "Rezerwuję i płacę zaliczkę", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Potwierdź rezerwację" })).toBeFocused();
  const confirm = page.getByRole("button", { name: "Potwierdzam i płacę 320 zł", exact: true });
  await expect(confirm).toBeDisabled();
  const terms = page.getByRole("checkbox", {
    name: "Rozumiem, że zaliczka jest bezzwrotna i zaliczana na poczet publikacji",
  });
  await terms.click();
  await expect(confirm).toBeEnabled();
  await confirm.click();
  await expect(page.getByRole("button", { name: "Rezerwuję…" })).toHaveAttribute(
    "aria-busy",
    "true",
  );
  await expect(page.getByText("Rezerwacja przyjęta")).toBeFocused();
  await expect(page.getByText("Zaliczka 320 zł (symulacja)")).toBeVisible();
  expect(await visiblePrimaries(page)).toBe(0);

  await page.reload();
  await expect(page.getByText("Rezerwacja przyjęta")).toBeVisible();
  await page.goto("/#/app/oferty");
  await expect(page.getByText("Kolejna rekrutacja zarezerwowana")).toHaveCount(1);
  await expect(page.getByRole("link", { name: "Zobacz ofertę kolejnej rekrutacji" })).toHaveCount(
    0,
  );
  await page.goto("/#/app");
  await expect(page.getByText("Kolejna rekrutacja zarezerwowana")).toBeVisible();
  // Once per company: the other BrightLabs job shows the recorded decision, not a new offer.
  await page.goto(`/#/app/oferty/${OTHER_JOB}/kolejna-rekrutacja`);
  await expect(page.getByText("Rezerwacja przyjęta")).toBeVisible();
  await expect(page.getByRole("button", { name: "Rezerwuję i płacę zaliczkę" })).toHaveCount(0);
});

test("P9: decline with a reason, save error and retry, changed decision and moderator log", async ({
  page,
}) => {
  await asKarolina(page);
  await page.goto(OFFER);
  await expect(page.getByText("Oferta pojawi się, gdy pierwszy kandydat")).toBeVisible();
  await page.goto(`${OFFER}?debug`);
  await page.getByRole("button", { name: "Wyczyść", exact: true }).click();
  await page.getByRole("button", { name: "Przygotuj scenariusz", exact: true }).click();
  await page.getByRole("button", { name: "Symuluj 21. dzień", exact: true }).click();
  await expect(page.getByText("21 dni od publikacji")).toBeVisible();

  await page.getByRole("button", { name: "Nie teraz", exact: true }).click();
  await expect(page.getByText("Co zdecydowało?")).toBeFocused();
  await page.getByLabel("Następny zapis zakończy się błędem").check();
  await page.getByRole("button", { name: "Nie mam kolejnej roli", exact: true }).click();
  await expect(page.getByRole("alert")).toContainText("Nie udało się zapisać decyzji");
  await expect(page.getByText("Nie udało się zapisać decyzji")).toBeFocused();
  await expect(page.getByRole("button", { name: "Nie mam kolejnej roli" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await page.getByRole("button", { name: "Spróbuj ponownie", exact: true }).click();
  await expect(page.getByText("Zapisaliśmy Twoją odpowiedź")).toBeFocused();
  await expect(page.locator(".p9-quote")).toHaveText("Nie mam kolejnej roli");

  await page.goto("/#/app/oferty");
  await expect(page.getByText("Odmowa zapisana")).toBeVisible();
  await page.goto(`${OFFER}?debug`);
  await page.getByRole("button", { name: "Zmień decyzję", exact: true }).click();
  await page.getByRole("button", { name: "Nie teraz", exact: true }).click();
  await page.getByRole("button", { name: "Inny powód", exact: true }).click();
  await page.getByLabel("Dodaj kilka słów (opcjonalnie)").fill("Rekrutujemy przez agencję");
  await page.getByRole("button", { name: "Zapisz powód", exact: true }).click();
  await expect(page.locator(".p9-quote")).toHaveText("Inny powód: „Rekrutujemy przez agencję”");

  const [download] = await Promise.all([
    page.waitForEvent("download"),
    page.getByRole("button", { name: "Eksportuj JSON", exact: true }).click(),
  ]);
  expect(download.suggestedFilename()).toMatch(/^p9-dziennik-\d{4}-\d{2}-\d{2}\.json$/);
  const events = JSON.parse(await readFile((await download.path())!, "utf8")) as {
    type: string;
  }[];
  const types = events.map((event) => event.type);
  for (const type of [
    "scenario_prepared",
    "day21_simulated",
    "decline_opened",
    "save_failed",
    "retry",
    "decline_saved",
    "decision_changed",
  ])
    expect(types).toContain(type);
});

for (const width of [1440, 390])
  test(`P9: all seven states fit ${width}px with one primary action at most`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await asKarolina(page);
    await page.goto(`${OFFER}?debug`);
    await page.getByRole("button", { name: "Przygotuj scenariusz", exact: true }).click();
    await page.getByRole("button", { name: "Symuluj 21. dzień", exact: true }).click();
    const expected = [
      "Rezerwuję i płacę zaliczkę",
      "Potwierdź rezerwację",
      "Rezerwuję…",
      "Rezerwacja przyjęta",
      "Co zdecydowało?",
      "Zapisaliśmy Twoją odpowiedź",
      "Nie udało się zapisać decyzji",
    ];
    for (const [index, text] of expected.entries()) {
      await page.locator(".p9-debug-btn", { hasText: new RegExp(`^${index + 1}$`) }).click();
      await expect(page.locator(".p9-card").getByText(text).first()).toBeVisible();
      expect(await visiblePrimaries(page)).toBeLessThanOrEqual(1);
      await noOverflow(page);
    }
    await page.locator(".p9-debug-btn", { hasText: /^1$/ }).click();
    const results = await new AxeBuilder({ page })
      .include(".p9")
      .withTags(["wcag2a", "wcag2aa"])
      .analyze();
    expect(results.violations).toEqual([]);
  });
