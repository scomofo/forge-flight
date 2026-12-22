// Run against the full app. Both tabs share an empty profile and use the real solver workers.
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { chromium } from "playwright";
import { checkedUrl } from "./browser-guard.mjs";

const base = checkedUrl(process.env.ACCEPTANCE_URL || "http://127.0.0.1:8092");
const glider = new URL("/mission/glider", base).href;
const button = (page, name) => page.getByRole("button", { name, exact: true });
const cg = (page) => page.getByRole("slider", { name: /CG from nose/ });
const reflection = (page) => page.getByRole("textbox", { name: "Design reflection" });
const seals = (page) => page.getByRole("listitem").filter({ hasText: "Reflection sealed" });
const ledger = (page) => page.getByRole("listitem").filter({ hasText: /^Iteration \d+ ·/ });
const drone = (page) => page.getByRole("link", { name: "Open bench for Drone arm" });
const note = (mm) =>
  `I moved the CG to ${mm} mm to change the static margin without adding mass. The model assumes tip loads.`;

async function testFromDesign(page) {
  await button(page, "Continue").click(); // Materials
  await button(page, "Continue").click(); // Simulate
  for (const name of ["Run static stress", "Run aero polar", "Run stability"]) {
    await button(page, name).click();
    await button(page, `${name} · done`).waitFor();
  }
  await button(page, "Continue").click(); // Make
  await button(page, "Check the cost").click();
  await button(page, "Continue").click(); // Test
  await button(page, "Run the virtual test").click();
  const result = page.getByRole("region", { name: "Virtual check result" });
  assert.match(await result.innerText(), /All required classroom checks are met/);
  await button(page, "Continue").click(); // Review
}

async function checkSeal(page, count, mm) {
  const score = count === 1 ? 90 : 100;
  await page
    .getByText(`Reflection score ${score}%. You’ve sealed ${count} design`, { exact: false })
    .waitFor();
  assert.equal(await seals(page).count(), count);
  assert.equal(await cg(page).inputValue(), String(mm));
  assert.equal(await reflection(page).inputValue(), note(mm));
  assert.equal(await reflection(page).isEditable(), false);
}

async function testAndSeal(page, count, mm) {
  await cg(page).fill(String(mm));
  await testFromDesign(page);
  await reflection(page).fill(note(mm));
  await button(page, "Seal this iteration").click();
  await checkSeal(page, count, mm);
}

async function checkBlocked(page, reason) {
  // Supply enough text so the minimum length alone cannot explain a disabled seal.
  const mm = await cg(page).inputValue();
  await reflection(page).fill(`I revised the reflection for the ${reason} design. ${note(mm)}`);
  assert.ok(await button(page, "Seal this iteration").isDisabled(), reason);
  assert.equal(await seals(page).count(), 1);
}

async function checkUnlocked(page) {
  await page.getByText(/3 sealed · Best reflection 100%/).waitFor();
  await drone(page).waitFor();
  await page.locator('[data-badge="full_seal"][data-earned="true"]').waitFor();
}

async function checkIndependentMissions(arm, plane) {
  await plane.goto(glider);
  await checkSeal(plane, 3, 145);
  const length = arm.getByRole("slider", { name: /^Length/ });
  await Promise.all([length.fill("175"), cg(plane).fill("160")]);
  await Promise.all([arm.reload(), plane.reload()]);
  assert.equal(await length.inputValue(), "175");
  assert.equal(await cg(plane).inputValue(), "160");
  assert.equal(await seals(plane).count(), 3);
  console.log("Edits to different missions survived reload in both tabs.");
}

async function checkConflictingDraft(page, stale) {
  await page.goto(glider);
  assert.equal(await cg(page).inputValue(), "160");
  await cg(page).fill("140");
  await cg(stale).fill("135");
  const conflict = stale.getByRole("alert").filter({ hasText: "Another tab saved" });
  await conflict.waitFor();
  assert.equal(await cg(stale).inputValue(), "135");
  const [download] = await Promise.all([
    stale.waitForEvent("download"),
    button(stale, "Download draft").click(),
  ]);
  assert.equal(await download.failure(), null);
  const draft = JSON.parse(await readFile(await download.path(), "utf8"));
  assert.equal(draft.vehicle.cg_fromNose_mm, 135);
  assert.equal(draft.ledger.filter((entry) => entry.action === "Reflection sealed").length, 3);

  // The saved version must still be available independently of either tab's in-memory state.
  await page.reload();
  assert.equal(await cg(page).inputValue(), "140");
  let confirmed = false;
  stale.once("dialog", async (dialog) => {
    confirmed = dialog.type() === "confirm";
    await dialog.accept();
  });
  await button(stale, "Load saved design").click();
  await conflict.waitFor({ state: "hidden" });
  assert.ok(confirmed, "Discarding the local draft must require confirmation");
  assert.equal(await cg(stale).inputValue(), "140");
  // Hold the lock until this document unloads. The next edit will still be
  // queued when reload starts, even on a fast machine.
  await stale.evaluate(
    () =>
      new Promise((ready, reject) => {
        navigator.locks.request("forge-flight-v1", () => new Promise(() => ready())).catch(reject);
      }),
  );
  await cg(stale).fill("130");
  await stale.reload();
  assert.equal(await cg(stale).inputValue(), "130");
  assert.equal(await seals(stale).count(), 3);
  console.log("A conflicting draft was downloadable and the saved design remained editable.");
}

async function checkQuotaRecovery(browser) {
  const page = await browser.newPage();
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.addInitScript(() => {
    const write = Storage.prototype.setItem;
    Storage.prototype.setItem = function (key, value) {
      if (
        !sessionStorage.getItem("retry") &&
        ["forge-flight-v1:glider", "forge-achievements"].includes(key)
      ) {
        throw new DOMException("Storage full", "QuotaExceededError");
      }
      write.call(this, key, value);
    };
  });
  await page.goto(glider);
  const retry = button(page, "Retry save");
  await retry.waitFor();
  await cg(page).fill("150");
  await button(page, "Download draft").waitFor();
  await page.evaluate(() => sessionStorage.setItem("retry", "yes"));
  await retry.click();
  await retry.waitFor({ state: "hidden" });
  await page.reload();
  assert.equal(await cg(page).inputValue(), "150");
  assert.deepEqual(errors, []);
  await page.close();
  console.log("The bench kept the draft when storage was full and recovered on retry.");
}

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_EXECUTABLE_PATH });
try {
  const context = await browser.newContext({ reducedMotion: "reduce" });
  context.setDefaultTimeout(15000);
  const errors = [];
  context.on("page", (page) => page.on("pageerror", (error) => errors.push(error.message)));
  const page = await context.newPage();
  const stale = await context.newPage();
  for (const tab of [page, stale]) {
    await tab.goto(glider);
    await button(tab, "Dismiss").waitFor();
  }

  await page.bringToFront();
  await button(page, "Accept brief").click();
  await testAndSeal(page, 1, 150);
  const history = await ledger(page).allTextContents();
  assert.equal(history.length, 7);
  await stale.bringToFront();
  await button(stale, "Dismiss").click();
  await button(stale, "Dismiss").waitFor({ state: "hidden" });
  for (const tab of [page, stale]) {
    await tab.reload();
    await checkSeal(tab, 1, 150);
    assert.deepEqual(await ledger(tab).allTextContents(), history);
  }
  console.log("Both tabs restored the 90% seal after dismissing a stale hint.");

  await page.bringToFront();
  await button(page, "Balsa (low density)").first().click();
  await checkSeal(page, 1, 150);
  await page.getByText("Iteration 1", { exact: true }).waitFor();
  await cg(page).fill("155");
  await button(page, "Review").click();
  await checkBlocked(page, "untested");
  await button(page, "Design").click();
  await cg(page).fill("150");
  await testFromDesign(page);
  await checkBlocked(page, "reverted and retested");
  console.log(
    "Reselecting balsa, editing without a test and retesting a duplicate earned no credit.",
  );

  await button(page, "Design").click();
  await testAndSeal(page, 2, 155);
  await stale.goto(base);
  await stale.getByText(/2 sealed · Best reflection 100%/).waitFor();
  await stale.locator('[data-badge="first_flight"][data-earned="true"]').waitFor();
  assert.equal(await drone(stale).count(), 0);
  await stale.locator('[data-badge="full_seal"][data-earned="false"]').waitFor();

  await button(page, "Start another design").click();
  await testAndSeal(page, 3, 145);
  await page.getByRole("link", { name: "Forge & Flight" }).click();
  await checkUnlocked(page);
  await page.reload();
  await checkUnlocked(page);
  await drone(page).click();
  await button(page, "Accept brief").waitFor();
  assert.equal(new URL(page.url()).pathname, "/mission/drone_arm");
  console.log(
    "Three tested gliders unlocked Drone arm and the Three iterations badge after reload.",
  );
  await checkIndependentMissions(page, stale);
  await checkConflictingDraft(page, stale);
  assert.deepEqual(errors, []);
  await context.close();
  await checkQuotaRecovery(browser);
} finally {
  await browser.close();
}
