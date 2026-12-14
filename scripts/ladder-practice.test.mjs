import { strict as assert } from "node:assert";
import { execFileSync } from "node:child_process";
import test from "node:test";

const { expected, exercises, missing, incomplete, replaced } = JSON.parse(
  execFileSync(
    process.execPath,
    [
      "--experimental-strip-types",
      "--input-type=module",
      "-e",
      `
      import { lessons } from "./src/course/catalog.ts";
      import { getLessonPractice } from "./src/course/lesson-practice.ts";
      import { ladderLessons } from "./src/course/ladder.ts";
      import { ladderPractice } from "./src/course/ladder-practice.ts";
      import { getLessonEnrichment } from "./src/course/lesson-enrichment.ts";
      import { lessonKey } from "./src/course/types.ts";
      const expected = ladderLessons.filter(l => !getLessonEnrichment(l)?.practice)
        .map(l => lessonKey(l.track, l.id));
      const missing = [], incomplete = [], replaced = [];
      for (const lesson of lessons) {
        const key = lessonKey(lesson.track, lesson.id);
        const enrichment = getLessonEnrichment(lesson);
        const exercise = getLessonPractice(lesson, enrichment);
        if (!exercise) missing.push(key);
        else if (!exercise.prompt.length || !exercise.answer.length) incomplete.push(key);
        if (enrichment?.practice && enrichment.practice !== exercise) replaced.push(key);
      }
      console.log(JSON.stringify({expected, exercises: ladderPractice, missing, incomplete, replaced}));
      `,
    ],
    { encoding: "utf8" },
  ),
);

test("only the three closed-book reviews omit practice and all original exercises remain", () => {
  assert.deepEqual(missing.sort(), [
    "engineering/capmastery",
    "materials/matmastery",
    "physics/masterycheck",
  ]);
  assert.deepEqual(incomplete, []);
  assert.deepEqual(replaced, []);
});

test("every advanced lesson has one ungraded exercise with a separate answer", () => {
  assert.deepEqual(Object.keys(exercises).sort(), expected.sort());
  const prompts = new Set();
  for (const [key, { prompt, answer }] of Object.entries(exercises)) {
    const question = prompt
      .map((block) => block.text)
      .join(" ")
      .trim();
    const worked = answer
      .map((block) => block.text)
      .join(" ")
      .trim();
    assert.ok(question && worked && question !== worked, key);
    assert.ok(!prompts.has(question), key);
    prompts.add(question);
  }
});

test("worked answers use the stated inputs and units", () => {
  const includes = (key, value) => {
    assert.ok(
      exercises[key].answer.some((block) => block.text.includes(value)),
      key + " " + value,
    );
  };
  const dynamicPressure = (speed) => (1000 * speed ** 2) / 2 / 1000;
  includes("physics-301/flow", 192 - (dynamicPressure(12) - dynamicPressure(4)) + " kPa");
  includes("physics-401/impact", (Math.sqrt(2 * 1e6 * 4) / 1000).toFixed(2) + " kN");
  includes("materials-201/creeprate", Math.round(1000 * (100 / 125) ** 5) + " h");
  includes("materials-301/fiber", Math.round(1 / (0.5 / 900 + 0.5 / 40)) + " MPa");
  includes("engineering-201/mises", Math.round(Math.hypot(90, Math.sqrt(3) * 50)) + " MPa");
  includes("engineering-301/bearing", Math.round(((20 / 5) ** 3 * 1e6) / 60000) + " h");
  includes("engineering-401/clocks", String(30000 / 100000 + 1500 / 2000));
});
