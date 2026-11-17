import { expect, test } from "@playwright/test";

test("create an account, then land on the lists page", async ({ page }) => {
  const email = `e2e-${Date.now()}-${Math.random().toString(36).slice(2, 8)}@example.test`;
  await page.goto("/login");
  await page.getByRole("button", { name: "Create account" }).first().click();
  await page.getByLabel("Name").fill("E2E user");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill("correct-horse-battery");
  await page.locator("form").getByRole("button", { name: "Create account" }).click();
  await expect(page).toHaveURL(/\/lists$/);
  await expect(page.getByRole("heading", { name: "Lists" })).toBeVisible();
});

test("the WaniKani page asks visitors to sign in", async ({ page }) => {
  await page.goto("/integrations");
  await expect(page.getByText("Sign in to connect WaniKani.")).toBeVisible();
});
