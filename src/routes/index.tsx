import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Lock } from "lucide-react";
import { missions, missionById, type Mission } from "@/forge/content/catalog";
import { unlocked, useForge } from "@/forge/store";
import { useEffect, useState } from "react";
import { SiteHeader } from "@/components/site-header";
import { CourseProgress } from "@/components/analytics";
import { BadgesShelf, AchievementToast } from "@/components/achievements";
import { GliderDrawing } from "@/components/forge/glider-drawing";
import { playClick } from "@/lib/audio";

export const Route = createFileRoute("/")({
  component: Bay,
  head: () => ({
    meta: [
      { title: "Forge & Flight" },
      {
        name: "description",
        content:
          "Design a glider, test it in a simulation and explore the math, physics and materials behind each decision.",
      },
    ],
  }),
});

const challenges: Record<Mission["artifactType"], string> = {
  glider: "Move the center of gravity to bring the glider into balance.",
  drone_arm: "Choose a tube stiff enough to support the motor.",
  water_rocket: "Check how far a fin bends in a gust.",
  rc_aircraft: "Size a wing spar without exceeding the mass limit.",
  payload: "Keep a loaded plate from sagging between its rails.",
};

function Bay() {
  const runs = useForge((s) => s.runs);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const init = () => {
      useForge.getState().ensure("glider");
      setReady(true);
    };
    if (useForge.persist.hasHydrated()) init();
    else return useForge.persist.onFinishHydration(init);
  }, []);

  return (
    <div className="forge min-h-dvh bg-hangar text-bone">
      <SiteHeader />
      <main className="mx-auto max-w-5xl px-5 pb-16 sm:px-8">
        <header className="grid items-center gap-5 border-b border-line-forge py-7 sm:grid-cols-2 sm:py-10">
          <div>
            <p className="font-mono text-xs uppercase tracking-widest text-brass">The Hangar</p>
            <h1 className="mt-2 text-4xl font-medium tracking-tight sm:text-5xl">
              Forge &amp; Flight
            </h1>
            <p className="mt-4 max-w-md leading-relaxed text-bone/80">
              Start with a balsa glider. Change one thing, predict the effect, then run a virtual
              test. Can you keep the glider light and stable at the same time?
            </p>
            <Link
              to="/learn"
              onClick={playClick}
              className="mt-2 inline-flex min-h-11 items-center gap-2 text-sm font-medium text-brass hover:underline"
            >
              Explore the courses <ArrowRight className="size-4" />
            </Link>
          </div>
          <div className="mx-auto w-full max-w-[31rem]">
            <GliderDrawing />
          </div>
        </header>

        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-[1fr_19rem]">
          <div className="min-w-0 space-y-8">
            <section>
              <h2 className="mb-4 text-2xl font-medium">Design missions</h2>
              <ul className="space-y-3">
                {missions.map((mission, i) => {
                  const open = (!mission.unlockAfter.length || ready) && unlocked(runs, mission);
                  const run = ready && runs[mission.id];
                  const prerequisites = mission.unlockAfter
                    .map((id) => missionById(id)?.title ?? id)
                    .join(" and ");
                  return (
                    <li
                      key={mission.id}
                      className="rounded-xl border border-line-forge bg-panel p-4 sm:p-5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex min-w-0 items-baseline gap-3">
                          <span className="font-mono text-xs text-brass">
                            {String(i + 1).padStart(2, "0")}
                          </span>
                          <h3 className="text-lg sm:text-xl">{mission.title}</h3>
                        </div>
                        {open ? (
                          <Link
                            to="/mission/$missionId"
                            params={{ missionId: mission.id }}
                            onClick={playClick}
                            aria-label={`Open bench for ${mission.title}`}
                            className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-brass px-4 text-sm font-medium text-brass-ink hover:brightness-110"
                          >
                            Open bench <ArrowRight className="size-4" />
                          </Link>
                        ) : (
                          <span className="inline-flex items-center gap-2 text-sm text-dust">
                            <Lock className="size-4" aria-hidden /> Locked
                          </span>
                        )}
                      </div>
                      <p className="mt-2 text-sm leading-relaxed text-bone/85">
                        {challenges[mission.artifactType]}
                      </p>
                      {open ? (
                        run && (
                          <p className="mt-1 text-xs text-dust">
                            Iteration {run.iteration}
                            {run.sealedCount
                              ? ` · ${run.sealedCount} sealed · Best reflection ${Math.round(run.bestRubric)}%`
                              : ""}
                          </p>
                        )
                      ) : (
                        <p className="mt-1 text-xs leading-relaxed text-dust">
                          {mission.locked
                            ? "Coming soon"
                            : `Unlock after ${prerequisites} · 3 sealed designs, best reflection score of at least 70%`}
                        </p>
                      )}
                    </li>
                  );
                })}
              </ul>
            </section>
            <BadgesShelf />
          </div>
          <aside>
            <CourseProgress />
          </aside>
        </div>
      </main>
      <AchievementToast />
    </div>
  );
}
