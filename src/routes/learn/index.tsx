import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteHeader } from "@/components/site-header";
import { courseIntro, lessonsFor, tracks } from "@/course/catalog";
import { useProgress } from "@/course/progress";
import { lessonComplete, lessonKey } from "@/course/types";
import { CourseProgress } from "@/components/analytics";
import { BadgesShelf, AchievementToast } from "@/components/achievements";
import { EngineeringCalculator } from "@/components/calculator";
import { playClick } from "@/lib/audio";

export const Route = createFileRoute("/learn/")({
  component: CoursesPage,
  head: () => ({
    meta: [{ title: "Courses · Forge & Flight" }],
  }),
});

function CoursesPage() {
  const completed = useProgress((s) => s.completed);
  const capstonePass = useProgress((s) => s.capstonePass);
  return (
    <div className="min-h-screen bg-bg text-ink">
      <SiteHeader />
      <main className="mx-auto max-w-5xl px-5 pb-24 pt-8 sm:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1fr_19rem]">
          <div className="min-w-0">
            <h1 className="font-serif text-4xl leading-tight sm:text-5xl">All courses</h1>
            <h2 className="mt-6 font-serif text-2xl leading-snug">{courseIntro.heading}</h2>
            {courseIntro.approach.map((paragraph) => (
              <p key={paragraph} className="mt-3 max-w-prose leading-relaxed text-muted">
                {paragraph}
              </p>
            ))}
            <details className="mt-4">
              <summary className="min-h-11 cursor-pointer py-2 font-medium text-accent">
                Progress, grading and shop terms
              </summary>
              <dl className="max-w-prose">
                {courseIntro.terms.map((t) => (
                  <div key={t.term} className="mt-3">
                    <dt className="font-medium text-ink">{t.term}</dt>
                    <dd className="mt-1 text-muted">{t.body}</dd>
                  </div>
                ))}
              </dl>
            </details>
            <ol className="mt-5 border-t border-line">
              {tracks.map((track) => {
                const trackLessons = lessonsFor(track.id);
                const passed = trackLessons.filter((lesson) =>
                  lessonComplete(lesson, completed[lessonKey(track.id, lesson.id)], capstonePass),
                ).length;
                const minutes = trackLessons.reduce((sum, lesson) => sum + lesson.minutes, 0);
                return (
                  <li key={track.id} className="border-b border-line">
                    <Link
                      to="/learn/$trackId"
                      params={{ trackId: track.id }}
                      onClick={playClick}
                      className="block rounded-lg px-2 py-5 transition-colors hover:bg-surface"
                    >
                      <span className="block font-serif text-2xl leading-snug">{track.course}</span>
                      <span className="mt-1 block max-w-prose text-sm leading-relaxed text-muted">
                        {track.lede}
                      </span>
                      <span className="mt-2 block text-sm tabular-nums text-accent">
                        {passed === 0
                          ? `${trackLessons.length} lessons`
                          : `${passed} of ${trackLessons.length} complete`}{" "}
                        · {minutes} min
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ol>

            <div className="mt-12">
              <BadgesShelf />
            </div>
          </div>

          <aside className="space-y-6">
            <CourseProgress />
          </aside>
        </div>
      </main>
      <EngineeringCalculator />
      <AchievementToast />
    </div>
  );
}
