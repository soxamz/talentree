import { expect, test } from "@playwright/test";

test("demo dashboard, progress update, request acceptance and an empty account", async ({
  page,
  browser,
  baseURL,
}) => {
  await page.goto("/dashboard");
  await expect(page).toHaveURL(/sign-in/);
  await page.getByRole("button", { name: /^Mira/ }).click();
  await expect(
    page.getByRole("heading", { name: /Welcome back, Mira/ }),
  ).toBeVisible();
  for (const title of [
    "Hours learned",
    "Hours taught",
    "Current streak",
    "Active swaps",
  ])
    await expect(page.getByText(title, { exact: true })).toBeVisible();
  for (const title of [
    "Progress over time",
    "Skills in progress",
    "Goals & milestones",
    "Upcoming sessions",
    "Swap requests",
    "Time balance",
    "Top matches",
    "Teaching impact",
    "Achievements",
    "Recent activity",
    "Chat",
    "Your profile",
  ]) {
    await expect(
      page.getByRole("heading", { name: title, exact: true }),
    ).toBeVisible();
  }
  await expect(
    page
      .locator("#dashboard-main")
      .getByText("Talentree is free. Never pay or ask for payment."),
  ).toBeVisible();
  const score = page
    .locator("#overview")
    .getByRole("img", { name: "44% progress" });
  await expect(score).toBeVisible();
  await page
    .getByRole("checkbox", { name: "Write your first for-loop" })
    .check();
  await expect(
    page.locator("#overview").getByRole("img", { name: "64% progress" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Accept", exact: true }).click();
  await expect(
    page
      .locator("#requests li")
      .filter({ hasText: "Aya" })
      .getByText("accepted", { exact: true }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Use dark mode" }).click();
  await expect(page.locator("html")).toHaveClass(/dark/);
  const partner = await browser.newContext({ baseURL });
  const jo = await partner.newPage();
  await jo.goto("/sign-in");
  await jo.getByRole("button", { name: /^Jo/ }).click();
  await expect(
    jo.getByRole("heading", { name: /Welcome back, Jo/ }),
  ).toBeVisible();
  const peerChat = jo.locator("#chat");
  await peerChat
    .locator("summary")
    .filter({ hasText: /^Mira$/ })
    .click();
  const myChat = page
    .locator("#chat > details")
    .filter({ has: page.locator("summary").filter({ hasText: /^Jo$/ }) });
  await myChat.locator("summary").filter({ hasText: /^Jo$/ }).click();
  await myChat.getByText("Write a message").click();
  await myChat.getByLabel("Message").fill("My first loop is ready.");
  await myChat.getByRole("button", { name: "Submit" }).click();
  await expect(peerChat.getByText("My first loop is ready.")).toBeVisible();
  const calendar = await page.request.get(
    "/api/dashboard/session?id=python-next&view=ics",
  );
  expect(await calendar.text()).toContain("BEGIN:VEVENT");
  await partner.close();
  const outsider = await browser.newContext({
    baseURL,
    viewport: { width: 390, height: 844 },
  });
  const fresh = await outsider.newPage();
  await fresh.goto("/sign-in");
  await fresh.getByRole("button", { name: "Sign up", exact: true }).click();
  await fresh.getByLabel("First name").fill("Alex");
  await fresh.getByRole("button", { name: "Create demo profile" }).click();
  await expect(
    fresh.getByRole("heading", { name: /Welcome back, Alex/ }),
  ).toBeVisible();
  await expect(fresh.getByText("No sessions yet.")).toBeVisible();
  await expect(
    fresh.getByText("No incoming or outgoing requests yet."),
  ).toBeVisible();
  expect(await fresh.evaluate(() => document.documentElement.scrollWidth)).toBe(
    390,
  );
  expect(
    (
      await outsider.request.get(
        "/api/dashboard/session?id=python-next&view=ics",
      )
    ).status(),
  ).toBe(404);
  expect(
    (
      await outsider.request.post("/api/dashboard", {
        headers: { origin: baseURL ?? "" },
        data: { kind: "milestone", goal: "python", item: "loops", done: false },
      })
    ).status(),
  ).toBe(404);
  expect(
    (
      await outsider.request.post("/api/dashboard", {
        headers: { origin: baseURL ?? "" },
        data: { kind: "fake" },
      })
    ).status(),
  ).toBe(400);
  expect(
    (
      await outsider.request.post("/api/dashboard", {
        headers: { origin: "https://example.com" },
        data: { kind: "report", subject: "Other", note: "Demo" },
      })
    ).status(),
  ).toBe(403);
  const guest = await browser.newContext({ baseURL });
  expect((await guest.request.get("/api/dashboard/events")).status()).toBe(401);
  expect(
    (
      await guest.request.get("/api/dashboard/session?id=python-next&view=ics")
    ).status(),
  ).toBe(401);
  expect(
    (
      await guest.request.post("/api/dashboard", {
        headers: { origin: baseURL ?? "" },
        data: { kind: "visibility", publicProgress: true },
      })
    ).status(),
  ).toBe(401);
  await guest.close();
  await outsider.close();
});
