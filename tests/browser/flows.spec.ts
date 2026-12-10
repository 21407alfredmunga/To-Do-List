import { expect, test, type Page } from "@playwright/test";

const password = "browser-pass-1";

async function noHorizontalOverflow(page: Page) {
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow).toBeLessThanOrEqual(1);
}

async function signUp(page: Page, email: string) {
  await page.goto("/signup");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(page).toHaveURL(/\/lists/);
}

async function logIn(page: Page, email: string) {
  await page.goto("/login");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: "Log in" }).click();
  await expect(page).toHaveURL(/\/lists/);
}

test.describe.configure({ mode: "serial" });

test.describe("accounts, lists, and tasks", () => {
  const stamp = `${Date.now()}-${Math.random().toString(16).slice(2)}`;
  const alice = `m4-alice-${stamp}@example.com`;
  const bob = `m4-bob-${stamp}@example.com`;
  let listUrl = "";

  test("signed-out visitors cannot open lists", async ({ page }) => {
    await page.goto("/lists");
    await expect(page).toHaveURL(/\/login/);
    await expect(page.getByRole("heading", { name: "Welcome back" })).toBeVisible();
    await expect(page.getByText("Groceries")).toHaveCount(0);

    await page.goto("/lists/550e8400-e29b-41d4-a716-446655440000");
    await expect(page).toHaveURL(/\/login/);
    await noHorizontalOverflow(page);
  });

  test("blank fields, focus order, and wrong credentials are announced", async ({ page }) => {
    await page.goto("/login");
    await page.getByLabel("Email").focus();
    await page.keyboard.press("Tab");
    await expect(page.getByLabel("Password")).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(page.getByRole("button", { name: "Log in" })).toBeFocused();

    await page.getByRole("button", { name: "Log in" }).click();
    await expect(page.getByRole("alert").filter({ hasText: "Enter your email address." })).toBeVisible();
    await expect(page.getByRole("alert").filter({ hasText: "Enter your password." })).toBeVisible();
    await expect(page.locator("body")).not.toContainText(/at \w+ \(/);

    await page.getByLabel("Email").fill(alice);
    await page.getByLabel("Password").fill("wrong-password-1");
    await page.getByRole("button", { name: "Log in" }).click();
    await expect(page.getByRole("alert").filter({ hasText: /match an account/i })).toBeVisible();
  });

  test("signup, list creation, and tasks persist", async ({ page }) => {
    await signUp(page, alice);
    await page.reload();
    await expect(page).toHaveURL(/\/lists/);
    await expect(page.getByRole("button", { name: "Log out" })).toBeVisible();
    await noHorizontalOverflow(page);

    await page.getByLabel("New list").fill("   ");
    await page.getByRole("button", { name: "Create list" }).click();
    await expect(page.getByRole("alert").filter({ hasText: /spaces/i })).toBeVisible();

    await page.getByLabel("New list").fill("Groceries");
    await page.getByRole("button", { name: "Create list" }).click();
    await page.getByRole("link", { name: /Groceries/ }).click();
    await expect(page.getByRole("heading", { level: 1, name: "Groceries" })).toBeVisible();
    listUrl = page.url();

    await page.getByLabel("New task").fill("   ");
    await page.getByRole("button", { name: "Add task" }).click();
    await expect(page.getByRole("alert").filter({ hasText: /spaces/i })).toBeVisible();

    for (const task of ["Milk", "Bread", "Eggs"]) {
      await page.getByLabel("New task").fill(task);
      await page.getByRole("button", { name: "Add task" }).click();
      await expect(page.getByRole("checkbox", { name: task })).toBeVisible();
    }
    await expect(page.getByText("3 open tasks")).toBeVisible();

    await page.getByRole("checkbox", { name: "Eggs" }).check();
    await expect(page.getByRole("checkbox", { name: "Eggs" })).toBeChecked();
    await expect(page.locator(".task", { hasText: "Eggs" }).locator(".task-text")).toHaveCSS(
      "text-decoration-line",
      "line-through",
    );
    await expect(page.getByText("2 open tasks")).toBeVisible();
    await page.reload();
    await expect(page.getByRole("checkbox", { name: "Eggs" })).toBeChecked();
    await expect(page.getByText("2 open tasks")).toBeVisible();

    await page.getByRole("checkbox", { name: "Eggs" }).uncheck();
    await expect(page.getByText("3 open tasks")).toBeVisible();
    await page.reload();
    await expect(page.getByRole("checkbox", { name: "Eggs" })).not.toBeChecked();
    await page.getByRole("checkbox", { name: "Eggs" }).check();
    await expect(page.getByText("2 open tasks")).toBeVisible();

    await page.goto("/lists");
    await expect(page.getByRole("link", { name: /Groceries/ })).toContainText("2 open tasks");
    await page.getByRole("link", { name: /Groceries/ }).click();

    const milk = page.locator(".task", { hasText: "Milk" });
    await milk.locator("summary").click();
    await milk.getByLabel("Task").fill("Oat milk");
    await milk.getByRole("button", { name: "Save task" }).click();
    await expect(page.getByText("Oat milk")).toBeVisible();
    await page.reload();
    await expect(page.getByText("Oat milk")).toBeVisible();

    await page.locator(".task", { hasText: "Bread" }).getByRole("button", { name: "Delete" }).click();
    await expect(page.getByText("Bread")).toHaveCount(0);
    await page.reload();
    await expect(page.getByText("Bread")).toHaveCount(0);
    await expect(page.getByText("1 open task")).toBeVisible();
    await noHorizontalOverflow(page);

    await page.getByLabel("List name").fill("Market");
    await page.getByRole("button", { name: "Save name" }).click();
    await expect(page.getByRole("heading", { level: 1, name: "Market" })).toBeVisible();
    await page.reload();
    await expect(page.getByRole("heading", { level: 1, name: "Market" })).toBeVisible();
    listUrl = page.url();

    await page.getByRole("button", { name: "Delete list" }).click();
    await page.getByRole("dialog").getByRole("button", { name: "Cancel" }).click();
    await page.reload();
    await expect(page.getByRole("heading", { level: 1, name: "Market" })).toBeVisible();
  });

  test("a second browser sees the same account and not another account", async ({ page, browser }) => {
    await logIn(page, alice);
    const second = await browser.newContext();
    const other = await second.newPage();
    await logIn(other, alice);
    await expect(other.getByRole("link", { name: /Market/ })).toBeVisible();
    await second.close();

    const bobContext = await browser.newContext();
    const bobPage = await bobContext.newPage();
    await signUp(bobPage, bob);
    await expect(bobPage.getByRole("link", { name: /Market/ })).toHaveCount(0);
    await bobPage.getByLabel("New list").fill("Bob errands");
    await bobPage.getByRole("button", { name: "Create list" }).click();
    await expect(bobPage.getByRole("link", { name: /Bob errands/ })).toBeVisible();
    await bobPage.goto(listUrl);
    await expect(bobPage.getByRole("heading", { name: "This list is not available" })).toBeVisible();
    await expect(bobPage.getByText("Oat milk")).toHaveCount(0);
    await bobContext.close();

    await page.goto("/lists");
    await expect(page.getByRole("link", { name: /Market/ })).toContainText("1 open task");
  });

  test("logout and an invalid session return to login, and saved data remains", async ({ page }) => {
    await logIn(page, alice);
    await page.getByRole("button", { name: "Log out" }).click();
    await expect(page).toHaveURL(/\/login/);
    await page.goto("/lists");
    await expect(page).toHaveURL(/\/login/);
    await expect(page.getByText("Market")).toHaveCount(0);

    await logIn(page, alice);
    await expect(page.getByRole("link", { name: /Market/ })).toBeVisible();

    const cookies = await page.context().cookies();
    const authCookies = cookies.filter((cookie) => cookie.name.includes("auth-token"));
    expect(authCookies.length).toBeGreaterThan(0);
    await page.context().addCookies(authCookies.map((cookie) => ({ ...cookie, value: "expired" })));
    await page.goto("/lists");
    await expect(page).toHaveURL(/\/login/);

    await logIn(page, alice);
    await page.getByRole("link", { name: /Market/ }).click();
    await page.getByRole("button", { name: "Delete list" }).click();
    await page.getByRole("dialog").getByRole("button", { name: "Delete list" }).click();
    await expect(page).toHaveURL(/\/lists$/);
    await expect(page.getByRole("link", { name: /Market/ })).toHaveCount(0);
  });

  test("a duplicate account shows a clear error", async ({ page }) => {
    await page.goto("/signup");
    await page.getByLabel("Email").fill(alice);
    await page.getByLabel("Password").fill(password);
    await page.getByRole("button", { name: "Create account" }).click();
    await expect(page.getByRole("alert").filter({ hasText: /already exists/i })).toBeVisible();
    await expect(page.locator("body")).not.toContainText(/at \w+ \(/);
  });
});

test("signup page labels are available before an account exists", async ({ page }) => {
  await page.context().clearCookies();
  await page.goto("/signup");
  await expect(page.getByLabel("Email")).toBeVisible();
  await expect(page.getByLabel("Password")).toBeVisible();
  await expect(page.getByRole("button", { name: "Create account" })).toBeVisible();
  await noHorizontalOverflow(page);
});
