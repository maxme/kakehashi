import { execFileSync } from "node:child_process";
import { type Browser, expect, type Page, test } from "@playwright/test";

const DATABASE_URL =
  process.env.DATABASE_URL ?? "postgres://kakehashi:kakehashi@localhost:5432/kakehashi";
const uniqueEmail = (tag: string) =>
  `e2e-${tag}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}@example.test`;

async function signUp(page: Page, email: string) {
  await page.goto("/login");
  await page.getByRole("button", { name: "Create account" }).first().click();
  await page.getByLabel("Name").fill("E2E reporter");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill("correct-horse-battery");
  await page.locator("form").getByRole("button", { name: "Create account" }).click();
  await expect(page).toHaveURL(/\/lists$/);
}

async function signedIn(browser: Browser, email: string) {
  const context = await browser.newContext();
  const page = await context.newPage();
  await signUp(page, email);
  return { context, page };
}

test("a reader reports an error on a word and an administrator resolves it", async ({
  browser,
}) => {
  const reporterEmail = uniqueEmail("reporter");
  const message = `wrong reading ${Date.now()}`;
  const reporter = await signedIn(browser, reporterEmail);
  await reporter.page.goto("/search?q=neko&id=1467640");
  const kind = reporter.page.getByRole("combobox", { name: "What is wrong" });
  // The button is there before the page is interactive: click until the form opens.
  await expect(async () => {
    await reporter.page.getByRole("button", { name: "Report an error" }).click({ timeout: 1000 });
    await expect(kind).toBeVisible({ timeout: 1000 });
  }).toPass();
  await kind.selectOption("reading");
  await reporter.page.getByRole("textbox", { name: "Details" }).fill(message);
  await reporter.page.getByRole("button", { name: "Send the report" }).click();
  await expect(reporter.page.getByText("Thank you.")).toBeVisible();
  await reporter.context.close();

  const adminEmail = uniqueEmail("admin");
  const admin = await signedIn(browser, adminEmail);
  execFileSync(
    "psql",
    [
      DATABASE_URL,
      "-v",
      "ON_ERROR_STOP=1",
      "-c",
      `UPDATE users SET role = 'admin' WHERE email = '${adminEmail}'`,
    ],
    { stdio: "pipe" },
  );
  await admin.page.goto("/admin");
  const row = admin.page.getByRole("listitem").filter({ hasText: message });
  await expect(row).toBeVisible();
  await expect(row).toContainText(reporterEmail);
  await row.getByRole("button", { name: "Mark resolved" }).click();
  await expect(admin.page.getByRole("listitem").filter({ hasText: message })).toHaveCount(0);
  await admin.context.close();
});
