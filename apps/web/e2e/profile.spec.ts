import { expect, test } from "@playwright/test";

test("choose a colour theme on the profile page and keep it after a reload", async ({ page }) => {
  const email = `e2e-profile-${Date.now()}-${Math.random().toString(36).slice(2, 8)}@example.test`;
  await page.goto("/login");
  await page.getByRole("button", { name: "Create account" }).first().click();
  await page.getByLabel("Name").fill("E2E user");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill("correct-horse-battery");
  await page.locator("form").getByRole("button", { name: "Create account" }).click();
  await expect(page).toHaveURL(/\/lists$/);

  await page.goto("/profile");
  await page.getByRole("button", { name: "Sakura" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-palette", "sakura");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-palette", "sakura");
  await expect(page.getByRole("button", { name: "Sakura" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );

  await page.getByRole("button", { name: "Matcha" }).click();
  await expect(page.locator("html")).not.toHaveAttribute("data-palette", /.*/);
});

test("each colour theme sets its accent colour", async ({ page }) => {
  const accents: Record<string, string> = {
    sakura: "#b0446a",
    ai: "#2f4a8a",
    yuzu: "#9a6a00",
    sumi: "#3d3d3d",
    kurenai: "#ad242f",
    kikyo: "#614498",
    asagi: "#00737c",
    tokiwa: "#00733a",
    kaki: "#b03f16",
  };
  await page.goto("/login");
  await page.evaluate(() => localStorage.setItem("theme", "light"));
  for (const [name, accent] of Object.entries(accents)) {
    await page.evaluate((palette) => localStorage.setItem("palette", palette), name);
    await page.goto("/login");
    const value = await page.evaluate(() =>
      getComputedStyle(document.documentElement).getPropertyValue("--accent").trim().toLowerCase(),
    );
    expect(value, name).toBe(accent);
  }
});
