// Run against the app with node --experimental-strip-types scripts/browser-mastery-corrections.mjs.
import assert from "node:assert/strict";
import { chromium } from "playwright";
import { checkedUrl } from "./browser-guard.mjs";
import { MASTERY_BANK } from "../src/course/synthesis.ts";
import { MAT_MASTERY_BANK } from "../src/course/matsynthesis.ts";
import { CAP_MASTERY_BANK } from "../src/course/capstone.ts";

const base = checkedUrl(process.env.ACCEPTANCE_URL || "http://127.0.0.1:8092");
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_EXECUTABLE_PATH });
try {
  for (const [lesson, key, bank] of [
    ["physics/masterycheck", "ff:mastery-w10", MASTERY_BANK],
    ["materials/matmastery", "ff:matcheck-w20", MAT_MASTERY_BANK],
    ["engineering/capmastery", "ff:capreview-w30", CAP_MASTERY_BANK],
  ]) {
    const page = await browser.newPage({
      viewport: { width: 390, height: 844 },
      reducedMotion: "reduce",
    });
    page.setDefaultTimeout(15000);
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));

    // Restore a pre-draft attempt with two missed questions and one filed correction.
    const answers = bank.map((item, i) =>
      i < 2 ? (item.answer + 1) % item.options.length : item.answer,
    );
    const corrections = { [bank[0].id]: "Existing correction" };
    const attempt = { phase: "results", answers, corrections };
    await page.addInitScript(
      ({ key, attempt }) => {
        // Reset the visit marker in this isolated test page to wait for hydration on each reload.
        localStorage.removeItem("axiom-progress");
        if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify(attempt));
      },
      { key, attempt },
    );

    const editor = page.getByRole("textbox", { name: "Correction for " + bank[1].prompt });
    const file = page.getByRole("button", { name: "File correction" }).nth(1);
    const complete = page.getByRole("status").filter({ hasText: /Mastery check complete/ });
    async function open() {
      await page.goto(new URL("/learn/" + lesson, base).href);
      await page.waitForFunction(
        (lesson) => JSON.parse(localStorage.getItem("axiom-progress"))?.state.lastKey === lesson,
        lesson,
      );
      await page.getByRole("tab", { name: /Try/ }).click();
      await editor.waitFor();
    }
    await open();
    await editor.fill("  ");
    assert.ok(await file.isDisabled());
    const draft = "I missed the first step.";
    await editor.pressSequentially(draft);
    assert.equal((await editor.inputValue()).trim(), draft);
    assert.equal(await complete.count(), 0);
    await open();
    assert.equal((await editor.inputValue()).trim(), draft);
    assert.equal(await complete.count(), 0);
    await file.click();
    await complete.waitFor();
    await open();
    await complete.waitFor();
    assert.equal(await editor.inputValue(), draft);
    await editor.fill("Revised correction");
    assert.equal(await complete.count(), 0);
    await file.click();
    await complete.waitFor();
    const saved = await page.evaluate((key) => JSON.parse(localStorage.getItem(key)), key);
    assert.deepEqual(saved.corrections, { ...corrections, [bank[1].id]: "Revised correction" });
    assert.deepEqual(errors, []);
    console.log(lesson, "passed");
    await page.close();
  }
} finally {
  await browser.close();
}
