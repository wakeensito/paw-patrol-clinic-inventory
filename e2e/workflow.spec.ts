import { test, expect } from "@playwright/test";
import type { Page } from "@playwright/test";
async function signIn(page: Page, role = "Office Manager") {
  await page.goto("");
  await page
    .getByRole("radio")
    .nth(role === "Office Manager" ? 0 : role === "Clinic Staff" ? 1 : 2)
    .check();
  await page.getByRole("button", { name: "Sign in to demo" }).click();
}
test("five-minute demo: consume, reorder CSV, deliver, audit, persist, staff, reset", async ({
  page,
}) => {
  await signIn(page);
  await expect(
    page.getByRole("heading", { name: "Inventory overview" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Update stock", exact: true }).click();
  await page.getByLabel("Quantity (boxes)").fill("10");
  await page.getByLabel("Note (optional)").fill("Showcase consumption");
  await page.getByRole("button", { name: "Save stock change" }).click();
  await expect(page.getByRole("status")).toContainText("25 boxes now on hand");
  await page.getByRole("link", { name: /Reorder list/ }).click();
  const row = page.getByRole("row").filter({ hasText: "Nitrile gloves" });
  await expect(row).toBeVisible();
  await expect(row).toContainText("75");
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Export CSV" }).click();
  const file = await download;
  expect(file.suggestedFilename()).toMatch(/paw-patrol-reorder.*\.csv/);
  const stream = await file.createReadStream();
  const chunks = [];
  for await (const chunk of stream!) chunks.push(chunk);
  expect(Buffer.concat(chunks).toString()).toContain(
    '"Nitrile gloves","PPE","Supply room","boxes","25","25","100","75"',
  );
  await page.getByRole("button", { name: "Receive Nitrile gloves" }).click();
  await page.getByLabel("Quantity (boxes)").fill("50");
  await page.getByLabel("Note (optional)").fill("Showcase delivery");
  await page.getByRole("button", { name: "Save stock change" }).click();
  await expect(row).toHaveCount(0);
  await page.getByRole("link", { name: "Activity log" }).click();
  await expect(page.getByText("Showcase consumption")).toBeVisible();
  await expect(page.getByText("Showcase delivery")).toBeVisible();
  await expect(page.getByText("25 → 75 on hand")).toBeVisible();
  await page.reload();
  await page.getByRole("button", { name: "Sign in to demo" }).click();
  await page.getByRole("link", { name: "Inventory", exact: true }).click();
  await page.getByRole("textbox", { name: "Search supplies" }).fill("Nitrile");
  await expect(
    page.getByRole("row").filter({ hasText: "Nitrile gloves" }),
  ).toContainText("75");
  await page.getByRole("button", { name: "Sign out", exact: true }).click();
  await page.getByRole("radio").nth(1).check();
  await page.getByRole("button", { name: "Sign in to demo" }).click();
  await expect(page.getByText("Read-only inventory access.")).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Update stock", exact: true }),
  ).toHaveCount(0);
  await page.getByRole("link", { name: /Reorder list/ }).click();
  await expect(page.getByRole("button", { name: "Export CSV" })).toBeDisabled();
  await expect(page.getByRole("button", { name: /Receive / })).toHaveCount(0);
  await page.getByRole("link", { name: "Demo settings" }).click();
  await expect(
    page.getByRole("button", { name: "Reset demo data" }),
  ).toBeDisabled();
  await page.getByRole("button", { name: "Switch demo account" }).click();
  await page.getByRole("radio").nth(2).check();
  await page.getByRole("button", { name: "Sign in to demo" }).click();
  await page.getByRole("link", { name: "Demo settings" }).click();
  await page.getByRole("button", { name: "Reset demo data" }).click();
  await page.getByRole("button", { name: "Restore sample data" }).click();
  await expect(page.getByRole("status")).toContainText("35 boxes");
});
test("filters, empty state, nonnegative inventory, keyboard stock editor", async ({
  page,
}) => {
  await signIn(page);
  await page.getByRole("link", { name: "Inventory", exact: true }).click();
  await page.getByLabel("Category", { exact: true }).selectOption("PPE");
  await page
    .getByLabel("Storage location", { exact: true })
    .selectOption("Supply room");
  await page
    .getByLabel("Stock status", { exact: true })
    .selectOption("Low stock");
  await expect(
    page.getByRole("row").filter({ hasText: "Isolation gowns" }),
  ).toBeVisible();
  await expect(
    page.getByRole("row").filter({ hasText: "Nitrile gloves" }),
  ).toHaveCount(0);
  await page.getByRole("textbox", { name: "Search supplies" }).fill("no match");
  await expect(page.getByText("No supplies match these filters")).toBeVisible();
  await page.getByRole("button", { name: "Clear filters" }).click();
  await page.getByRole("button", { name: "Update Nitrile gloves" }).click();
  await page.getByLabel("Quantity (boxes)").fill("36");
  await page.getByRole("button", { name: "Save stock change" }).click();
  await expect(
    page.getByRole("region", { name: "Record stock change" }),
  ).toBeVisible();
  expect(
    await page
      .getByLabel("Quantity (boxes)")
      .evaluate((el: HTMLInputElement) => el.validity.rangeOverflow),
  ).toBe(true);
});
test("storage failure does not commit an unpersisted stock change", async ({
  page,
}) => {
  await signIn(page);
  await page.evaluate(() => {
    Storage.prototype.setItem = () => {
      throw new DOMException("Quota exceeded", "QuotaExceededError");
    };
  });
  await page.getByRole("button", { name: "Update stock", exact: true }).click();
  await page.getByLabel("Quantity (boxes)").fill("10");
  await page.getByRole("button", { name: "Save stock change" }).click();
  await expect(
    page.getByRole("alert").filter({ hasText: "Unable to save" }),
  ).toBeVisible();
  await expect(
    page.getByText("On hand:", { exact: false }).first(),
  ).toContainText("35 boxes");
});
test("desktop and mobile screenshots have no page overflow", async ({
  page,
}) => {
  await page.goto("");
  await page.screenshot({
    path: "docs/screenshots/sign-in.png",
    fullPage: true,
  });
  await page.getByRole("button", { name: "Sign in to demo" }).click();
  await page.screenshot({
    path: "docs/screenshots/dashboard.png",
    fullPage: true,
  });
  await page.getByRole("link", { name: "Inventory", exact: true }).click();
  await page.screenshot({
    path: "docs/screenshots/inventory.png",
    fullPage: true,
  });
  await page.setViewportSize({ width: 390, height: 844 });
  for (const route of [
    "dashboard",
    "inventory",
    "reorder",
    "activity",
    "settings",
  ]) {
    await page.goto(`#/${route}`);
    await expect(page.locator("h1")).toBeVisible();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      ),
    ).toBe(true);
  }
  await page.goto("#/dashboard");
  await page.screenshot({
    path: "docs/screenshots/mobile.png",
    fullPage: true,
  });
});
