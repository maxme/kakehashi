import { execFileSync } from "node:child_process";
import { type Browser, expect, type Page, test } from "@playwright/test";

const DATABASE_URL =
  process.env.DATABASE_URL ?? "postgres://kakehashi:kakehashi@localhost:5432/kakehashi";

const uniqueEmail = (tag: string) =>
  `e2e-${tag}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}@example.test`;

/** Creates an account through the sign-up form and leaves the page signed in. */
async function signUp(page: Page, email: string) {
  await page.goto("/login");
  await page.getByRole("button", { name: "Create account" }).first().click();
  await page.getByLabel("Name").fill("E2E user");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill("correct-horse-battery");
  await page.locator("form").getByRole("button", { name: "Create account" }).click();
  await expect(page).toHaveURL(/\/lists$/);
}

/** Gives an account the admin role directly in the database (the test's only shortcut). */
function promoteToAdmin(email: string) {
  execFileSync(
    "psql",
    [
      DATABASE_URL,
      "-v",
      "ON_ERROR_STOP=1",
      "-c",
      `UPDATE users SET role = 'admin' WHERE email = '${email}'`,
    ],
    { stdio: "pipe" },
  );
}

async function newSignedInPage(browser: Browser, email: string) {
  const context = await browser.newContext();
  const page = await context.newPage();
  await signUp(page, email);
  return { context, page };
}

test("a regular user gets no admin page", async ({ browser }) => {
  const { context, page } = await newSignedInPage(browser, uniqueEmail("user"));
  const response = await page.goto("/admin");
  expect(response?.status()).toBe(404);
  await context.close();
});

test("an admin lists users and makes another user an admin", async ({ browser }) => {
  const adminEmail = uniqueEmail("admin");
  const targetEmail = uniqueEmail("target");
  const { context: targetContext } = await newSignedInPage(browser, targetEmail);
  await targetContext.close();

  const { context, page } = await newSignedInPage(browser, adminEmail);
  promoteToAdmin(adminEmail);
  await page.goto("/admin");
  await expect(page.getByRole("heading", { name: "Example sentences" })).toBeVisible();

  const row = page.getByRole("listitem").filter({ hasText: targetEmail });
  await expect(row).toBeVisible();
  await row.getByRole("button", { name: "Make admin" }).click();
  await expect(row.getByText("Admin", { exact: true })).toBeVisible();
  await context.close();
});
