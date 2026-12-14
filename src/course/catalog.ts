import type { Lesson, Track, TrackId } from "./types.ts";
import { ladderLessons, ladderTracks } from "./ladder.ts";
import { manufacturingLessons, manufacturingTrack } from "./manufacturing.ts";
import { mathLessons, mathTrack } from "./math.ts";
import { physicsW1Lessons } from "./physics-w1.ts";
import { physicsW2Lessons } from "./physics-w2.ts";
import { physicsW3Lessons } from "./physics-w3.ts";
import { physicsW4Lessons } from "./physics-w4.ts";
import { physicsW5Lessons } from "./physics-w5.ts";
import { physicsW6Lessons } from "./physics-w6.ts";
import { physicsW7Lessons } from "./physics-w7.ts";
import { physicsW8Lessons } from "./physics-w8.ts";
import { physicsW9Lessons } from "./physics-w9.ts";
import { physicsW10Lessons } from "./physics-w10.ts";
import { materialsW11Lessons } from "./materials-w11.ts";
import { materialsW12Lessons } from "./materials-w12.ts";
import { materialsW13Lessons } from "./materials-w13.ts";
import { materialsW14Lessons } from "./materials-w14.ts";
import { materialsW15Lessons } from "./materials-w15.ts";
import { materialsW16Lessons } from "./materials-w16.ts";
import { materialsW17Lessons } from "./materials-w17.ts";
import { materialsW18Lessons } from "./materials-w18.ts";
import { materialsW19Lessons } from "./materials-w19.ts";
import { materialsW20Lessons } from "./materials-w20.ts";
import { engineeringW21Lessons } from "./engineering-w21.ts";
import { engineeringW22Lessons } from "./engineering-w22.ts";
import { engineeringW23Lessons } from "./engineering-w23.ts";
import { engineeringW24Lessons } from "./engineering-w24.ts";
import { engineeringW25Lessons } from "./engineering-w25.ts";
import { engineeringW26Lessons } from "./engineering-w26.ts";
import { engineeringW27Lessons } from "./engineering-w27.ts";
import { engineeringW28Lessons } from "./engineering-w28.ts";
import { engineeringW29Lessons } from "./engineering-w29.ts";
import { engineeringW30Lessons } from "./engineering-w30.ts";

export const tracks: Track[] = [
  mathTrack,
  {
    id: "physics",
    index: "01",
    title: "Physics",
    course: "Physics 101",
    lede: "Follow a glider from launch to landing. Use forces, energy and momentum to explain its motion."
  },
  {
    id: "materials",
    index: "02",
    title: "Materials",
    course: "Materials 101",
    lede: "Why does one part bend while another cracks? Trace the difference back to the material and how it was made."
  },
  {
    id: "engineering",
    index: "03",
    title: "Engineering",
    course: "Engineering 101",
    lede: "Turn a brief into a design, compare options and decide what to change when a test surprises you."
  },
  manufacturingTrack,
  ...ladderTracks,
];

export const introTrackIds = ["math", "physics", "materials", "engineering"] as const satisfies readonly TrackId[];

export const lessons: Lesson[] = [
  ...mathLessons,
  ...physicsW1Lessons,
  ...physicsW2Lessons,
  ...physicsW3Lessons,
  ...physicsW4Lessons,
  ...physicsW5Lessons,
  ...physicsW6Lessons,
  ...physicsW7Lessons,
  ...physicsW8Lessons,
  ...physicsW9Lessons,
  ...physicsW10Lessons,
  ...materialsW11Lessons,
  ...materialsW12Lessons,
  ...materialsW13Lessons,
  ...materialsW14Lessons,
  ...materialsW15Lessons,
  ...materialsW16Lessons,
  ...materialsW17Lessons,
  ...materialsW18Lessons,
  ...materialsW19Lessons,
  ...materialsW20Lessons,
  ...engineeringW21Lessons,
  ...engineeringW22Lessons,
  ...engineeringW23Lessons,
  ...engineeringW24Lessons,
  ...engineeringW25Lessons,
  ...engineeringW26Lessons,
  ...engineeringW27Lessons,
  ...engineeringW28Lessons,
  ...engineeringW29Lessons,
  ...engineeringW30Lessons,
  ...manufacturingLessons,
  ...ladderLessons,
];

export type CourseTerm = { term: string; body: string };

export const courseIntro: { heading: string; approach: string[]; terms: CourseTerm[] } = {
  heading: "Where to start",
  approach: [
    "New to engineering? Start with Math Runway, then work through Physics, Materials, Engineering and Manufacturing. If you already know the basics, pick a topic below. Every lesson is open.",
    "Each lesson pairs a worked example with a hands-on task. Try changing one value at a time and predict what will happen before you check the result.",
  ],
  terms: [
    { term: "Bench", body: "The interactive part of a lesson. Open Try to change a design, take measurements or test an idea." },
    { term: "Quiz passed", body: "Answer at least three of the four questions on Check correctly. Math Runway requires all four. You can retry and keep your best score." },
    { term: "Bench done", body: "You marked the task complete. The quiz score is recorded separately." },
    { term: "Capstone complete", body: "Write all five sections of the design package and score at least 70% on the self-assessment." },
    { term: "Stock", body: "The raw material you buy, such as a bar, sheet or tube. Check the supplier’s units against the drawing before you order." },
    { term: "Mill and lathe", body: "A mill spins the cutting tool. A lathe spins the workpiece." },
    { term: "DRO", body: "The digital readout shows the position of a machine axis. Check whether it’s displaying inches or millimetres." },
    { term: "Caliper and micrometer", body: "A caliper can measure several dimensions, including outside and inside diameters. A micrometer typically measures a smaller range with finer resolution." },
  ],
};

const coreOrder: TrackId[] = ["math", "physics", "materials", "engineering"];

export function isIntroTrack(track: string) {
  return (introTrackIds as readonly string[]).includes(track);
}

export function getTrack(id: string) {
  return tracks.find((t) => t.id === id);
}

export function lessonsFor(track: TrackId) {
  return lessons.filter((l) => l.track === track).sort((a, b) => a.index - b.index);
}

export function getLesson(track: string, id: string) {
  return lessons.find((l) => l.track === track && l.id === id);
}

export function lessonNeighbors(track: TrackId, id: string) {
  const ordered = isIntroTrack(track)
    ? coreOrder.flatMap((t) => lessonsFor(t))
    : lessonsFor(track);
  const i = ordered.findIndex((l) => l.track === track && l.id === id);
  return {
    prev: i > 0 ? ordered[i - 1] : undefined,
    next: i >= 0 && i < ordered.length - 1 ? ordered[i + 1] : undefined,
  };
}
