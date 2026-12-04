import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { readFile } from "node:fs/promises";
import { STORAGE_KEY } from "../../src/features/prototype/storage";
import { ERROR_LOG_KEY } from "../../src/features/prototype/error-log";

test("unexpected error shows the recovery screen, keeps data and records a safe log entry", async ({
  page,
}) => {
  await page.goto("/#/oferty?debug=crash&q=prywatna-fraza");
  const title = page.getByRole("heading", { level: 1, name: "Ta strona przestała działać" });
  await expect(title).toBeVisible();
  await expect(title).toBeFocused();
  await expect(page.getByRole("alert")).toContainText("Nie udało się wyświetlić widoku");
  const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).analyze();
  expect(results.violations).toEqual([]);

  await page.getByRole("button", { name: "Pobierz moje dane", exact: true }).click();
  await expect(page.getByRole("status")).toHaveText(
    "W tej przeglądarce nie ma zapisanych zmian do pobrania.",
  );
  const raw = '{"saved":"zapis, którego aplikacja nie umie odczytać"}';
  await page.evaluate(([key, value]) => localStorage.setItem(key, value), [STORAGE_KEY, raw]);
  const [download] = await Promise.all([
    page.waitForEvent("download"),
    page.getByRole("button", { name: "Pobierz moje dane", exact: true }).click(),
  ]);
  expect(download.suggestedFilename()).toMatch(/^doroboty-scenariusz-\d{4}-\d{2}-\d{2}\.json$/);
  expect(await readFile((await download.path())!, "utf8")).toBe(raw);
  await expect(page.getByRole("status")).toHaveText("Pobrano plik z Twoimi danymi.");
  expect(await page.evaluate((key) => localStorage.getItem(key), STORAGE_KEY)).toBe(raw);

  const log = await page.evaluate((key) => localStorage.getItem(key), ERROR_LOG_KEY);
  expect(log).toContain("Test ekranu awaryjnego");
  expect(log).toContain('"route":"/oferty"');
  expect(log).not.toContain("prywatna-fraza");

  await page.goto("/#/app/settings?debug");
  await page.reload();
  const panel = page.getByRole("region", { name: "Dziennik błędów" });
  await expect(panel).toContainText(
    "render · Error: Test ekranu awaryjnego (?debug=crash) · /oferty",
  );
  await panel.getByRole("button", { name: "Wyczyść dziennik błędów" }).click();
  await expect(panel).toContainText("Brak zapisanych błędów.");
  await page.goto("/#/app/settings");
  await expect(page.getByRole("region", { name: "Dziennik błędów" })).toHaveCount(0);
});

test("recovery screen fits a phone, reloads and links home", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/#/?debug=crash");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Ta strona przestała działać");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  const reload = page.getByRole("button", { name: "Odśwież stronę", exact: true });
  const download = page.getByRole("button", { name: "Pobierz moje dane", exact: true });
  const reloadBox = (await reload.boundingBox())!;
  expect(reloadBox.y).toBeGreaterThan((await download.boundingBox())!.y);
  expect(reloadBox.height).toBeGreaterThanOrEqual(44);
  await page.keyboard.press("Tab");
  await expect(download).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(reload).toBeFocused();
  await page.getByRole("link", { name: "Przejdź na stronę główną" }).click();
  await expect(page.getByRole("heading", { level: 1 })).not.toHaveText(
    "Ta strona przestała działać",
  );
});
