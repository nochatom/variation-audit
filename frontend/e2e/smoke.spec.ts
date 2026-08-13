import { test, expect } from "@playwright/test";

/**
 * Smoke tests — public pages render, key content is present, and navigation
 * works. Runs on both the desktop-chromium and mobile-chromium projects
 * (see playwright.config.ts), so every assertion is implicitly a
 * responsive-viewport check too.
 */

test.describe("landing page", () => {
  test("renders hero, brand, and primary CTAs", async ({ page }) => {
    await page.goto("/");
    await expect(page).toHaveTitle(/VariationiQ/);
    await expect(page.getByRole("heading", { level: 1 })).toContainText(/variation revenue/i);
    // Brand mark + wordmark (canonical LogoMark).
    await expect(page.getByRole("link", { name: /VariationiQ home/i }).first()).toBeVisible();
    await expect(page.getByRole("link", { name: /Start Free Analysis/i }).first()).toBeVisible();
  });

  test("has no horizontal overflow", async ({ page }) => {
    await page.goto("/");
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(1); // sub-pixel rounding tolerated
  });
});

test.describe("navigation", () => {
  test("landing → pricing → login are reachable", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("link", { name: "Pricing", exact: true }).first().click();
    await expect(page).toHaveURL(/\/pricing/);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();

    await page.goto("/pricing");
    await page.getByRole("link", { name: /Sign in|Get started/i }).first().click();
    await expect(page).toHaveURL(/\/login/);
  });
});

test.describe("login page", () => {
  test("renders login/signup toggle and form", async ({ page }) => {
    await page.goto("/login");
    await expect(page.getByRole("button", { name: "Log in", exact: true })).toBeVisible();
    await expect(page.getByRole("button", { name: "Sign up", exact: true })).toBeVisible();
    await expect(page.getByPlaceholder(/name@company/i)).toBeVisible();
    await expect(page.getByRole("button", { name: /Sign in with Google/i })).toBeVisible();
  });

  test("toggling to Sign up reveals the organization field", async ({ page }) => {
    await page.goto("/login");
    await expect(page.getByPlaceholder(/Harbourside Electrical/i)).toBeHidden();
    await page.getByRole("button", { name: "Sign up", exact: true }).click();
    await expect(page.getByPlaceholder(/Harbourside Electrical/i)).toBeVisible();
  });
});

test.describe("pricing page", () => {
  test("renders plans, billing toggle, and Most Popular", async ({ page }) => {
    await page.goto("/pricing");
    await expect(page.getByRole("button", { name: "Monthly", exact: true })).toBeVisible();
    await expect(page.getByRole("button", { name: /Annual · 2 months free/i })).toBeVisible();
    await expect(page.getByText("Most Popular")).toBeVisible();
    await expect(page.getByRole("link", { name: "Contact Sales", exact: true }).first()).toBeVisible();
  });

  test("billing interval toggle switches price period", async ({ page }) => {
    await page.goto("/pricing");
    await expect(page.getByText(/\/ month/i).first()).toBeVisible();
    await page.getByRole("button", { name: /Annual · 2 months free/i }).click();
    await expect(page.getByText(/\/ year/i).first()).toBeVisible();
  });
});

test.describe("accept-invite page", () => {
  test("renders registration form with input-label pairing and password visibility toggle", async ({ page }) => {
    // Also handle preflights for CORS (registered first, so lower priority)
    await page.route(/localhost:8000/, async (route) => {
      if (route.request().method() === "OPTIONS") {
        await route.fulfill({
          status: 204,
          headers: {
            "Access-Control-Allow-Origin": "*",
            "Access-Control-Allow-Methods": "GET,POST,PATCH,DELETE,OPTIONS",
            "Access-Control-Allow-Headers": "*",
          },
        });
      } else {
        await route.fulfill({
          status: 200,
          contentType: "application/json",
          headers: {
            "Access-Control-Allow-Origin": "*",
            "Access-Control-Allow-Methods": "GET,POST,PATCH,DELETE,OPTIONS",
            "Access-Control-Allow-Headers": "*",
          },
          body: JSON.stringify({}),
        });
      }
    });

    // Mock the backend API for invitation preview (registered last, so higher priority)
    await page.route(/\/invitations\/mock-token$/, async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        headers: {
          "Access-Control-Allow-Origin": "*",
          "Access-Control-Allow-Methods": "GET,POST,PATCH,DELETE,OPTIONS",
          "Access-Control-Allow-Headers": "*",
        },
        body: JSON.stringify({
          email: "newuser@company.com.au",
          org_name: "Mock Enterprise",
          role: "member",
          account_exists: false, // forces the 'register' stage form
        }),
      });
    });

    await page.goto("/accept-invite/mock-token");

    // Wait for stage to transition to "register"
    await expect(page.getByRole("heading", { name: "Join Mock Enterprise" })).toBeVisible();

    // Verify labels are present and pair with inputs
    const fullNameLabel = page.getByText("Full name (optional)", { exact: true });
    await expect(fullNameLabel).toBeVisible();
    const fullNameInput = page.locator("#fullName");
    await expect(fullNameInput).toBeVisible();

    const passwordLabel = page.getByText("Password", { exact: true });
    await expect(passwordLabel).toBeVisible();
    const passwordInput = page.locator("#password");
    await expect(passwordInput).toBeVisible();

    // Clicking the "Full name" label should focus the corresponding input
    await fullNameLabel.click();
    await expect(fullNameInput).toBeFocused();

    // Clicking the "Password" label should focus the password input
    await passwordLabel.click();
    await expect(passwordInput).toBeFocused();

    // Verify Show/Hide password toggle behavior
    const toggleButton = page.getByRole("button", { name: "Show password" });
    await expect(toggleButton).toBeVisible();
    await expect(passwordInput).toHaveAttribute("type", "password");

    // Toggle to show password
    await toggleButton.click();
    await expect(passwordInput).toHaveAttribute("type", "text");
    await expect(page.getByRole("button", { name: "Hide password" })).toBeVisible();

    // Toggle back to hide password
    await page.getByRole("button", { name: "Hide password" }).click();
    await expect(passwordInput).toHaveAttribute("type", "password");
  });
});
