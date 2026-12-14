import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { lessons, tracks } from "@/course/catalog";
import { JOB_KEY } from "@/course/job";
import { useProgress } from "@/course/progress";
import { lessonComplete, lessonKey } from "@/course/types";

// Group the applied courses with their subject. Count only completed lessons,
// including the capstone's written package. Mission scores have a separate rubric.
const subjects = tracks
  .filter((track) => !track.id.includes("-"))
  .map((track) => ({
    track,
    lessons: lessons.filter((l) => l.track === track.id || l.track.startsWith(`${track.id}-`)),
  }));

export function CourseProgress() {
  const completed = useProgress((s) => s.completed);
  const capstonePass = useProgress((s) => s.capstonePass);
  const lastKey = useProgress((s) => s.lastKey);
  const last = lessons.find((l) => lessonKey(l.track, l.id) === lastKey);

  return (
    <section className="rounded-xl border border-line-forge bg-panel p-5 text-bone">
      <h2 className="font-forge text-lg font-medium">Your progress</h2>
      <p className="mt-1 text-sm text-dust">Lessons completed across all levels</p>
      <ul className="my-5 space-y-4">
        {subjects.map(({ track, lessons }) => {
          const count = lessons.filter((l) =>
            lessonComplete(l, completed[lessonKey(l.track, l.id)], capstonePass),
          ).length;
          return (
            <li key={track.id}>
              <div className="flex justify-between gap-2 text-sm">
                <span>{track.id === "math" ? track.course : track.title}</span>
                <span className="font-mono text-xs text-dust">
                  {count} / {lessons.length}
                </span>
              </div>
              <div className="mt-2 h-1 overflow-hidden rounded-full bg-line-forge">
                <div
                  className="h-full bg-brass"
                  style={{ width: `${(100 * count) / lessons.length}%` }}
                />
              </div>
            </li>
          );
        })}
      </ul>
      <div className="border-t border-line-forge pt-4 text-sm">
        {last ? (
          <Link
            to="/learn/$trackId/$lessonId"
            params={{ trackId: last.track, lessonId: last.id }}
            className="block"
          >
            <span className="text-dust">Last lesson</span>
            <span className="mt-1 flex items-center justify-between gap-3 text-brass">
              {last.title} <ArrowRight className="size-4 shrink-0" />
            </span>
          </Link>
        ) : lastKey === JOB_KEY ? (
          <Link
            to="/learn/job"
            className="flex min-h-11 items-center justify-between gap-3 text-brass"
          >
            Return to the shelf project <ArrowRight className="size-4 shrink-0" />
          </Link>
        ) : (
          <>
            <p className="leading-relaxed text-dust">
              Unsure where to start? Find the math topics worth reviewing.
            </p>
            <Link
              to="/learn/diagnostic"
              className="mt-1 flex min-h-11 items-center justify-between gap-2 text-brass"
            >
              Take the math diagnostic <ArrowRight className="size-4" />
            </Link>
          </>
        )}
      </div>
    </section>
  );
}
