import { expect, type Page, test } from "@playwright/test";

const phone = { width: 360, height: 740 };

async function signUp(page: Page) {
  const email = `e2e-${Date.now()}-${Math.random().toString(36).slice(2, 8)}@example.test`;
  await page.goto("/login");
  await page.getByRole("button", { name: "Create account" }).first().click();
  await page.getByLabel("Name").fill("E2E user");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill("correct-horse-battery");
  await page.locator("form").getByRole("button", { name: "Create account" }).click();
  await expect(page).toHaveURL(/\/lists$/);
}

test("the lists menu of a word stays on the screen of a phone and closes", async ({ page }) => {
  await page.setViewportSize(phone);
  await signUp(page);
  await page.goto("/search?q=neko&id=1467640");
  const button = page.getByRole("button", { name: "Save to list" });
  await button.click();
  const manage = page.getByRole("link", { name: "Manage lists" });
  await expect(manage).toBeInViewport({ ratio: 1 });
  const box = await manage.boundingBox();
  expect(box && box.x >= 0 && box.x + box.width <= phone.width).toBe(true);

  await page.keyboard.press("Escape");
  await expect(manage).toBeHidden();
  await expect(button).toBeFocused();

  await button.click();
  await page.getByRole("heading", { level: 1 }).click();
  await expect(manage).toBeHidden();
});

test("visitors reach the history, the settings and the sign-in page from the menu", async ({
  page,
}) => {
  await page.setViewportSize(phone);
  await page.goto("/");
  await page.getByRole("button", { name: "Menu" }).click();
  for (const name of ["History", "Settings", "Licences", "Sign in"]) {
    await expect(page.getByRole("menuitem", { name })).toBeInViewport({ ratio: 1 });
  }
  await page.getByRole("menuitem", { name: "Settings" }).click();
  await expect(page).toHaveURL(/\/settings$/);
  await expect(page.getByRole("menuitem", { name: "Settings" })).toBeHidden();
});
