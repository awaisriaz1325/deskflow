import { expect, test } from "@playwright/test";

async function login(page: import("@playwright/test").Page, password: string) {
  await page.goto("/login");
  await page.getByLabel("Email").fill("customer1@acme.test");
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: "Log in" }).click();
}

test("customer logs in, creates a ticket and sees it in the list", async ({ page }) => {
  const title = `Playwright ticket ${Date.now()}`;
  await login(page, "Password123!");
  await expect(page).toHaveURL(/dashboard/);

  await page.getByRole("link", { name: "Tickets" }).click();
  await page.getByLabel("Title").fill(title);
  await page.getByLabel("Description").fill("Created by the Playwright journey test.");
  await page.getByRole("button", { name: "Create ticket" }).click();

  await expect(page.getByRole("link", { name: new RegExp(title) })).toBeVisible();
});

test("wrong password shows an inline error", async ({ page }) => {
  await login(page, "WrongPassword!");
  await expect(page.getByRole("main").getByRole("alert")).toHaveText("Email or password is incorrect");
  await expect(page).toHaveURL(/login/);
});
