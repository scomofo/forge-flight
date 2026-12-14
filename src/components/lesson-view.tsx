import { useEffect, useRef, useState, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { SectionContinuation } from "@/components/section-continuation";
import { nextManufacturingSection } from "@/course/section-navigation";
import { Bench } from "@/components/bench";
import { ExampleInputs } from "@/components/example-inputs";
import { getExampleContext } from "@/course/example-context";
import type { ExampleContext } from "@/course/types";
import { ConceptHelp } from "@/components/concept-help";
import { LessonSections } from "@/components/lesson-sections";
import { EnrichmentAt, LessonPractice } from "@/components/lesson-enrichment";
import { getLessonEnrichment } from "@/course/lesson-enrichment";
import type { LessonEnrichment } from "@/course/enrichment-types";
import { getLessonPractice } from "@/course/lesson-practice";
import { LessonAnimations } from "@/components/lesson-animation";
import { LessonClip } from "@/components/lesson-clip";
import { lessonFigures } from "@/components/figures";
import { Quiz } from "@/components/quiz";
import { isIntroTrack, lessonNeighbors } from "@/course/catalog";
import { useProgress } from "@/course/progress";
import {
  isPassed,
  lessonKey,
  PASS_AT,
  type IdeaHelp,
  type Lesson,
  type LessonReadBlock,
} from "@/course/types";
import { cn } from "@/lib/cn";

const steps = ["Read", "Try", "Check"] as const;

function splitPoint(body: string) {
  const cut = body.indexOf(". ");
  if (cut === -1 || cut > 220) return { point: body, rest: "" };
  return { point: body.slice(0, cut + 1), rest: body.slice(cut + 2) };
}

function StartHere({ lesson, figure }: { lesson: Lesson; figure?: ReactNode }) {
  const parts = lesson.start.split(" || ");
  const opening = lesson.opening;
  if (!opening || opening.mode === "prose") {
    return (
      <section>
        <h2 className="font-serif text-sm text-accent">{opening?.heading ?? "Start here"}</h2>
        <div className="mt-4 flex flex-col gap-4">
          {parts.filter(Boolean).map((line, i) => (
            <div key={i}>
              <p className={cn("max-w-prose leading-relaxed text-ink", i === 0 ? "text-lg" : "")}>
                {line}
              </p>
              {i === 0 && figure ? figure : null}
            </div>
          ))}
        </div>
      </section>
    );
  }

  const labels = opening?.labels ?? ["The problem", "The idea", "How it works"];
  const rows = parts
    .map((line, i) => [labels[i] ?? `Part ${i + 1}`, line] as [string, string])
    .filter((row) => Boolean(row[1]));
  return (
    <section>
      <h2 className="font-serif text-sm text-accent">{opening?.heading ?? "Start here"}</h2>
      <ol className="mt-4 flex flex-col gap-6">
        {rows.map(([label, line], i) => (
          <li key={`${label}-${i}`}>
            <p className="text-sm font-medium text-accent">{label}</p>
            <p className="mt-1 max-w-prose text-lg leading-relaxed text-ink">{line}</p>
            {i === 0 && figure ? figure : null}
          </li>
        ))}
      </ol>
    </section>
  );
}

function Example({
  text,
  heading = "Worked example",
  help,
  context,
}: {
  text: string;
  heading?: string;
  help?: IdeaHelp[];
  context?: ExampleContext;
}) {
  const parts = text.split(" || ");
  const rows = [
    ["Problem", parts[0]],
    ["Solution", parts[1]],
    ["What the result tells you", parts[2]],
  ].filter((row): row is [string, string] => Boolean(row[1]));
  return (
    <section className="rounded-lg border border-line bg-surface px-4 py-4 sm:px-5">
      <h2 className="font-serif text-sm text-accent">{heading}</h2>
      <ExampleInputs context={context} />
      <ol className="mt-3 flex flex-col gap-4">
        {rows.map(([label, line]) => (
          <li key={label}>
            <p className="text-sm font-medium text-accent">{label}</p>
            <p className="mt-1 max-w-prose leading-relaxed text-ink">{line}</p>
          </li>
        ))}
      </ol>
      {help?.length ? <ConceptHelp help={help} /> : null}
    </section>
  );
}

function Move({ text, heading = "Putting it to work" }: { text: string; heading?: string }) {
  const parts = text.split(" || ");
  const rows = [
    ["When to use it", parts[0]],
    ["How to do it", parts[1]],
    ["What to check", parts[2]],
  ].filter((row): row is [string, string] => Boolean(row[1]));
  return (
    <section className="rounded-lg border border-line px-4 py-4 sm:px-5">
      <h2 className="font-serif text-sm text-accent">{heading}</h2>
      <ol className="mt-3 flex flex-col gap-4">
        {rows.map(([label, line]) => (
          <li key={label}>
            <p className="text-sm font-medium text-accent">{label}</p>
            <p className="mt-1 max-w-prose leading-relaxed text-ink">{line}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

function Task({ prompt, note }: { prompt: string; note: string }) {
  const steps = prompt.split(" || ").filter(Boolean);
  if (steps.length === 0 && !note.trim()) return null;
  return (
    <section
      data-lesson-task
      className="rounded-lg border border-line bg-surface px-4 py-4 sm:px-5"
    >
      <h2 className="font-serif text-sm text-accent">Your task</h2>
      {steps.length > 0 ? (
        <ol className="mt-3 flex flex-col gap-2">
          {steps.map((line, i) => (
            <li key={i} className="flex gap-3">
              <span
                aria-hidden
                className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-accent-soft text-sm font-medium text-accent"
              >
                {i + 1}
              </span>
              <p className="max-w-prose leading-relaxed text-ink">{line}</p>
            </li>
          ))}
        </ol>
      ) : null}
      {note.trim() ? (
        <aside data-lesson-note className="mt-4 border-l-2 border-accent pl-4">
          <p className="text-sm font-medium text-accent">Note</p>
          <p className="mt-1 max-w-prose text-sm leading-relaxed text-muted">{note}</p>
        </aside>
      ) : null}
    </section>
  );
}

/**
 * Explicit practical-evidence action for the Try tab. The learner marks the
 * bench work done themselves — this is their call, not a grade, and it is
 * recorded separately from the check score. Never inferred from opening the
 * bench.
 */
function PracticalMark({ progressKey }: { progressKey: string }) {
  const done = useProgress((s) => s.practical[progressKey]);
  const markPractical = useProgress((s) => s.markPractical);
  return (
    <section className="mt-8 rounded-lg border border-line px-4 py-4 sm:px-5">
      <h2 className="font-serif text-sm text-accent">Bench work</h2>
      {done ? (
        <p className="mt-2 max-w-prose leading-relaxed text-ink">
          You marked this task complete. Your quiz score is saved separately.
        </p>
      ) : (
        <>
          <p className="mt-2 max-w-prose leading-relaxed text-muted">
            Finished the task? Mark it here to keep track. This won’t affect your quiz score.
          </p>
          <button
            type="button"
            onClick={() => markPractical(progressKey)}
            className="mt-3 inline-flex min-h-11 items-center rounded-lg border border-accent px-4 text-sm font-medium text-accent transition-transform duration-150 active:scale-[0.96]"
          >
            Mark bench work done
          </button>
        </>
      )}
    </section>
  );
}

function legacyReadFlow(): LessonReadBlock[] {
  return [
    { kind: "idea", idea: 0 },
    { kind: "idea", idea: 1 },
    { kind: "idea", idea: 2 },
    { kind: "example" },
    { kind: "move" },
  ];
}

function ReadFlow({ lesson, enrichment }: { lesson: Lesson; enrichment?: LessonEnrichment }) {
  const flow = lesson.readFlow ?? legacyReadFlow();
  return (
    <div>
      {flow.map((block, i) => {
        if (block.kind === "idea") {
          const idea = lesson.ideas[block.idea];
          const { point, rest } = splitPoint(idea.body);
          return (
            <section key={`idea-${block.idea}-${i}`} className="border-b border-line py-8">
              {block.label ? <p className="font-serif text-sm text-accent">{block.label}</p> : null}
              <h2 className="mt-2 font-serif text-2xl text-ink">{idea.heading}</h2>
              <p className="mt-3 max-w-prose text-lg leading-relaxed text-ink">{point}</p>
              {rest ? <p className="mt-3 max-w-prose leading-relaxed text-muted">{rest}</p> : null}
              {idea.formula ? (
                <p className="mt-4 break-words font-serif text-xl text-accent">{idea.formula}</p>
              ) : null}
              {idea.formulaNote ? (
                <p className="mt-2 max-w-prose text-sm leading-relaxed text-muted">
                  {idea.formulaNote}
                </p>
              ) : null}
              {idea.sections?.length ? <LessonSections sections={idea.sections} /> : null}
              {idea.help?.length ? <ConceptHelp help={idea.help} /> : null}
              <LessonAnimations lesson={lesson} idea={block.idea} />
              <EnrichmentAt enrichment={enrichment} at={`idea-${block.idea}`} />
            </section>
          );
        }
        if (block.kind === "example") {
          return (
            <div key={`example-${i}`} className="mt-8">
              <Example
                text={lesson.example}
                heading={block.heading}
                help={lesson.exampleHelp}
                context={getExampleContext(lesson.track, lesson.id)}
              />
              <EnrichmentAt enrichment={enrichment} at="example" />
            </div>
          );
        }
        if (block.kind === "move") {
          return (
            <div key={`move-${i}`} className="mt-4">
              <Move text={lesson.use} heading={block.heading} />
              <EnrichmentAt enrichment={enrichment} at="move" />
            </div>
          );
        }
        return (
          <aside key={`aside-${i}`} className="my-8 border-l-2 border-accent pl-4">
            <p className="text-sm font-medium text-accent">{block.heading}</p>
            <p className="mt-2 max-w-prose leading-relaxed text-ink">{block.body}</p>
          </aside>
        );
      })}
    </div>
  );
}

export function LessonView({ lesson }: { lesson: Lesson }) {
  const [step, setStep] = useState(0);
  const key = lessonKey(lesson.track, lesson.id);
  const mark = useProgress((s) => s.mark);
  const visit = useProgress((s) => s.visit);
  const score = useProgress((s) => s.completed[key]);
  const capstoneDone = useProgress((s) => s.capstonePass);
  const practicalDone = useProgress((s) => s.practical[key]);
  const need = lesson.passAt ?? PASS_AT;
  // The capstone's completion signal is its rubric gate, not its quiz: the
  // bench reports the gate verdict into the progress store. Everywhere else
  // the badge names exactly what it records — a quiz pass, and separately,
  // whether the learner marked the bench work done.
  const isCapstone = lesson.bench === "cappackage";
  const quizPassed = isPassed(score, need);
  const badgeParts: string[] = [];
  if (isCapstone && capstoneDone) badgeParts.push("Capstone complete");
  else if (quizPassed) badgeParts.push("Quiz passed");
  if (practicalDone && !isCapstone) badgeParts.push("Bench done");
  const badge = badgeParts.length ? ` · ${badgeParts.join(" · ")}` : "";
  const { prev, next } = lessonNeighbors(lesson.track, lesson.id);
  const Figure = lessonFigures[key];
  const enrichment = getLessonEnrichment(lesson);
  const practice = getLessonPractice(lesson, enrichment);
  const tabs = useRef<HTMLDivElement>(null);
  const stepStart = useRef<HTMLDivElement>(null);

  function selectStep(index: number) {
    setStep(index);
    // The buttons at the end of a long reading should land at the start of
    // the new step, even if its content is much shorter.
    tabs.current
      ?.querySelectorAll<HTMLButtonElement>('[role="tab"]')
      [index]?.focus({ preventScroll: true });
    stepStart.current?.scrollIntoView({ block: "start" });
  }

  useEffect(() => {
    visit(key);
  }, [key, visit]);

  return (
    <article className="mx-auto max-w-3xl px-5 pb-24 pt-8 sm:px-8">
      <p className="font-serif text-sm text-accent">
        Lesson {String(lesson.index).padStart(2, "0")} · {lesson.minutes} min
        {badge}
      </p>
      <h1 className="mt-3 font-serif text-4xl leading-tight text-ink sm:text-5xl">
        {lesson.title}
      </h1>
      <div className="mt-8">
        <StartHere
          lesson={lesson}
          figure={
            Figure ? (
              <>
                <ExampleInputs context={getExampleContext(lesson.track, lesson.id)} compact />
                <Figure />
              </>
            ) : undefined
          }
        />
      </div>
      <p className="mt-10 max-w-prose text-sm font-medium text-accent">Lesson goal</p>
      <p className="mt-1 max-w-prose text-lg leading-relaxed text-ink">{lesson.lede}</p>

      <div ref={stepStart} className="mt-8" aria-hidden />
      <div
        ref={tabs}
        className="sticky top-0 z-10 -mx-5 border-y border-line bg-bg px-5 sm:-mx-8 sm:px-8"
      >
        <div className="grid grid-cols-3" role="tablist" aria-label="Lesson steps">
          {steps.map((item, i) => (
            <button
              key={item}
              type="button"
              role="tab"
              aria-selected={step === i}
              tabIndex={step === i ? 0 : -1}
              onKeyDown={(e) => {
                const index = {
                  ArrowRight: (i + 1) % steps.length,
                  ArrowLeft: (i + steps.length - 1) % steps.length,
                  Home: 0,
                  End: steps.length - 1,
                }[e.key];
                if (index !== undefined) {
                  e.preventDefault();
                  selectStep(index);
                }
              }}
              onClick={() => selectStep(i)}
              className={cn("min-h-11 text-sm", step === i ? "text-ink" : "text-muted")}
            >
              <span
                className={cn(
                  "inline-block border-b-2 py-3",
                  step === i ? "border-accent" : "border-transparent",
                )}
              >
                {i + 1} {item}
              </span>
            </button>
          ))}
        </div>
      </div>

      {step === 0 ? (
        <div>
          <EnrichmentAt enrichment={enrichment} at="opening" />
          <ReadFlow lesson={lesson} enrichment={enrichment} />
          <button
            type="button"
            onClick={() => selectStep(1)}
            className="mt-8 inline-flex min-h-11 items-center rounded-lg bg-accent px-4 text-sm font-medium text-accent-ink transition-transform duration-150 active:scale-[0.96]"
          >
            Try the bench
          </button>
        </div>
      ) : null}

      {step === 1 ? (
        <div className="pt-8">
          {practice ? <LessonPractice key={key} practice={practice} /> : null}
          <Task prompt={lesson.prompt} note={lesson.note} />
          <div className="mt-8">
            <Move text={lesson.use} />
          </div>
          <div className="mt-8">
            <Bench key={`${lesson.track}/${lesson.id}`} id={lesson.bench} />
          </div>
          {isCapstone ? null : <PracticalMark progressKey={key} />}
          {lesson.clip ? <LessonClip clip={lesson.clip} /> : null}
          <button
            type="button"
            onClick={() => selectStep(2)}
            className="mt-8 inline-flex min-h-11 items-center rounded-lg bg-accent px-4 text-sm font-medium text-accent-ink transition-transform duration-150 active:scale-[0.96]"
          >
            Take the check
          </button>
        </div>
      ) : null}

      {step === 2 ? (
        <div className="pt-8">
          <p className="mb-5 max-w-prose text-sm leading-relaxed text-muted">
            {isCapstone
              ? "This check is for practice. Complete the written package and self-assessment in Try to finish the capstone."
              : `You need ${need} out of ${lesson.checks.length} to pass. You can try again and keep your best score.`}
          </p>
          <Quiz
            lesson={lesson}
            next={next ? { track: next.track, id: next.id, title: next.title } : undefined}
            onResult={(n) => mark(key, n)}
          />
        </div>
      ) : null}

      <nav className="mt-16 flex items-center justify-between gap-4 border-t border-line pt-6 text-sm">
        {prev ? (
          <Link
            to="/learn/$trackId/$lessonId"
            params={{ trackId: prev.track, lessonId: prev.id }}
            className="min-h-11 text-muted"
          >
            ← {prev.title}
          </Link>
        ) : (
          <span />
        )}
        {next ? (
          <Link
            to="/learn/$trackId/$lessonId"
            params={{ trackId: next.track, lessonId: next.id }}
            className="min-h-11 text-right text-ink"
          >
            {next.title} →
          </Link>
        ) : nextManufacturingSection(lesson.track) ? (
          <SectionContinuation track={lesson.track} />
        ) : isIntroTrack(lesson.track) ? (
          <Link to="/learn/job" className="min-h-11 text-right text-ink">
            The shelf job →
          </Link>
        ) : (
          <Link
            to="/learn/$trackId"
            params={{ trackId: lesson.track }}
            className="min-h-11 text-right text-ink"
          >
            Back to the course
          </Link>
        )}
      </nav>
    </article>
  );
}
