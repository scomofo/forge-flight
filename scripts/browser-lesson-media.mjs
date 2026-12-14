// Run against the app with node --experimental-strip-types scripts/browser-lesson-media.mjs.
import assert from "node:assert/strict";
import { chromium } from "playwright";
import { checkedUrl } from "./browser-guard.mjs";
import { animationAssets } from "../src/course/animation-assets.ts";
import { lessons } from "../src/course/catalog.ts";

const base = checkedUrl(process.env.ACCEPTANCE_URL || "http://127.0.0.1:8092");
const animations = Object.values(animationAssets);
const clips = lessons.filter((lesson) => lesson.clip?.src);
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_EXECUTABLE_PATH });

try {
  for (const [width, height, reducedMotion] of [
    [1280, 900, "no-preference"],
    [390, 844, "reduce"],
  ]) {
    const page = await browser.newPage({ viewport: { width, height }, reducedMotion });
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));

    async function visit(key) {
      await page.goto(new URL(`/learn/${key}`, base).href, { waitUntil: "domcontentloaded" });
      // Wait for hydration before pressing controls on a server-rendered page.
      await page.waitForFunction(
        (key) => JSON.parse(localStorage.getItem("axiom-progress"))?.state.lastKey === key,
        key,
      );
    }

    async function checkPlayback(src) {
      const video = page.locator(`video[src="${src}"]`);
      await video.waitFor();
      assert.ok(await video.evaluate((v) => v.controls && v.playsInline && !v.loop), src);
      await page.waitForFunction(
        (src) => document.querySelector(`video[src="${src}"]`)?.currentTime > 0.1,
        src,
      );
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), src);
    }

    for (const key of new Set(animations.map((a) => a.lesson))) {
      await visit(key);
      assert.equal(await page.locator("video").count(), 0, key);
      for (const asset of animations.filter((a) => a.lesson === key)) {
        const poster = page.locator(`img[src="${asset.poster}"]`);
        await poster.scrollIntoViewIfNeeded();
        await poster.evaluate((img) => img.decode());
        assert.equal(await poster.getAttribute("alt"), asset.alt);
        const figure = page.locator("figure").filter({ hasText: asset.title });
        await figure.getByRole("button", { name: "Play animation" }).press("Enter");
        await checkPlayback(asset.mp4);
        assert.ok(
          await figure.locator("video").evaluate((v) => {
            const frameHeight = (v.clientWidth * v.videoHeight) / v.videoWidth;
            return v.clientHeight >= frameHeight + 48;
          }),
          `${asset.id}: leave space for the controls below the diagram`,
        );
        await figure.getByRole("button", { name: "Show still image" }).click();
        await poster.waitFor();
        assert.equal(await page.locator("video").count(), 0);
      }
    }

    for (const { track, id, clip } of clips) {
      await visit(`${track}/${id}`);
      await page.getByRole("tab", { name: /Try/ }).click();
      const player = page.locator(`video[src="${clip.src}"]`);
      await player.scrollIntoViewIfNeeded();
      await player.evaluate(async (v) => {
        if (!v.paused || v.autoplay) throw new Error("Unexpected autoplay");
        const image = new Image();
        image.src = v.poster;
        await image.decode();
        await v.play();
      });
      await checkPlayback(clip.src);
    }

    // A server-rendered image can fail before the component hydrates.
    const sample = animations[0];
    await page.route(`**${sample.poster}`, (route) => route.abort());
    await visit(sample.lesson);
    const figure = page.locator("figure").filter({ hasText: sample.title });
    await figure.scrollIntoViewIfNeeded();
    await figure.getByRole("status").waitFor();
    assert.ok((await figure.innerText()).includes(sample.alt));
    await figure.getByRole("button", { name: "Play animation" }).click();
    await checkPlayback(sample.mp4);

    assert.deepEqual(errors, []);
    await page.close();
    console.log(`${width}px: ${animations.length} animations and ${clips.length} clips passed`);
  }
} finally {
  await browser.close();
}
