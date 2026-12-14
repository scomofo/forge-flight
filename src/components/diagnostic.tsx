import { useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  DIAGNOSTIC_TOPICS,
  TOPIC_LABELS,
  diagnosticQuestions,
  recommendModules,
  type DiagnosticTopic,
  type TopicScore,
} from "@/course/diagnostic";
import { useProgress } from "@/course/progress";
import { shuffledOrder } from "@/lib/shuffle";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";

type Stage = "intro" | "quiz" | "results";

function initialScores(scores?: Record<string, number>) {
  return Object.fromEntries(
    DIAGNOSTIC_TOPICS.map((topic) => [topic, scores?.[topic] ?? 0]),
  ) as Record<DiagnosticTopic, number>;
}

export function Diagnostic() {
  const [stage, setStage] = useState<Stage>("intro");
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [attempt, setAttempt] = useState(0);
  const savePlacement = useProgress((s) => s.savePlacement);
  const lastPlacement = useProgress((s) => s.placement);
  const [correct, setCorrect] = useState(() => initialScores());
  const heading = useRef<HTMLHeadingElement>(null);
  const question = diagnosticQuestions[index];

  useEffect(() => {
    heading.current?.focus();
  }, [index, stage]);

  if (stage === "intro") {
    return (
      <div className="mx-auto max-w-3xl px-5 pb-24 pt-8 sm:px-8">
        <p className="font-serif text-sm text-accent">Math Runway · Placement</p>
        <h1 className="mt-3 font-serif text-4xl leading-tight text-ink sm:text-5xl">
          Which math lessons should I take?
        </h1>
        <p className="mt-4 max-w-prose text-lg leading-relaxed text-ink">
          Try 24 questions across six topics to see what’s worth reviewing before Physics 101. Allow
          about 45 minutes. There’s no timer, and you can use your notes and a calculator.
        </p>
        <p className="mt-4 max-w-prose leading-relaxed text-muted">
          Each topic has four questions. If you miss one, we’ll suggest a lesson to help. Geometry
          and trigonometry share a lesson with vectors. You can open any lesson regardless of your
          score.
        </p>
        <p className="mt-3 max-w-prose text-sm leading-relaxed text-muted">
          Finish in one sitting. Only your latest completed results are saved in this browser.
        </p>
        {lastPlacement ? (
          <div className="mt-6 rounded-lg border border-line bg-surface px-4 py-4 sm:px-5">
            <p className="text-sm font-medium text-accent">Your last placement</p>
            <ul className="mt-2 grid grid-cols-2 gap-1 sm:grid-cols-3">
              {DIAGNOSTIC_TOPICS.map((t) => (
                <li key={t} className="text-sm text-muted">
                  {TOPIC_LABELS[t]}:{" "}
                  <span className="tabular-nums text-ink">{lastPlacement[t] ?? 0} / 4</span>
                </li>
              ))}
            </ul>
            <Button
              variant="quiet"
              className="mt-2 text-accent"
              onClick={() => {
                setCorrect(initialScores(lastPlacement));
                setStage("results");
              }}
            >
              View my recommendations →
            </Button>
          </div>
        ) : null}
        <Button className="mt-8" onClick={() => setStage("quiz")}>
          {lastPlacement ? "Retake the diagnostic" : "Begin the diagnostic"}
        </Button>
      </div>
    );
  }

  if (stage === "quiz") {
    const revealed = picked !== null;
    // Options are shuffled with a seeded order (same mechanism as the lesson
    // quiz) so the correct answer is not always first; grading still uses the
    // canonical option index.
    const order = shuffledOrder(question.options.length, `diagnostic/${question.id}/${attempt}`);
    return (
      <div className="mx-auto max-w-3xl px-5 pb-24 pt-8 sm:px-8">
        <p className="font-serif text-sm text-accent">
          Question {index + 1} of {diagnosticQuestions.length} · {TOPIC_LABELS[question.topic]}
        </p>
        <h1
          ref={heading}
          tabIndex={-1}
          className="mt-3 font-serif text-2xl leading-snug text-ink focus:outline-none"
        >
          {question.prompt}
        </h1>
        <div className="mt-5 flex flex-col gap-2">
          {order.map((i) => {
            const option = question.options[i];
            const isAnswer = i === question.answer;
            const isPick = i === picked;
            return (
              <button
                key={i}
                type="button"
                disabled={revealed}
                onClick={() => setPicked(i)}
                className={cn(
                  "min-h-11 rounded-lg border px-4 py-3 text-left text-sm leading-snug transition-transform duration-150 ease-out active:not-disabled:scale-[0.96]",
                  !revealed && "border-line bg-surface",
                  revealed && isAnswer && "border-accent bg-accent-soft text-ink",
                  revealed && isPick && !isAnswer && "border-ink bg-surface",
                  revealed && !isAnswer && !isPick && "border-line opacity-50",
                )}
              >
                {option}
              </button>
            );
          })}
        </div>
        {revealed ? (
          <div className="mt-5">
            <div role="status">
              <p className="text-sm font-medium text-ink">
                {picked === question.answer
                  ? "That’s right."
                  : `The answer is ${question.options[question.answer]}.`}
              </p>
              <p className="mt-2 max-w-prose text-sm leading-relaxed text-muted">{question.why}</p>
            </div>
            <Button
              className="mt-5"
              onClick={() => {
                const nextCorrect = { ...correct };
                if (picked === question.answer) nextCorrect[question.topic] += 1;
                setCorrect(nextCorrect);
                if (index === diagnosticQuestions.length - 1) {
                  savePlacement(nextCorrect);
                  setStage("results");
                  return;
                }
                setPicked(null);
                setIndex(index + 1);
              }}
            >
              {index === diagnosticQuestions.length - 1 ? "See my results" : "Next question"}
            </Button>
          </div>
        ) : null}
      </div>
    );
  }

  const byTopic = {} as Record<DiagnosticTopic, TopicScore>;
  for (const topic of DIAGNOSTIC_TOPICS) {
    byTopic[topic] = { correct: correct[topic], total: 4 };
  }
  const review = recommendModules(byTopic).filter((r) => r.take);
  return (
    <div className="mx-auto max-w-3xl px-5 pb-24 pt-8 sm:px-8">
      <p className="font-serif text-sm text-accent">Math Runway · Your results</p>
      <h1
        ref={heading}
        tabIndex={-1}
        className="mt-3 font-serif text-4xl leading-tight text-ink focus:outline-none sm:text-5xl"
      >
        {review.length === 0
          ? "You’re ready for Physics 101"
          : review.length === 1
            ? "One lesson to review"
            : `${review.length} lessons to review`}
      </h1>
      <p className="mt-4 max-w-prose leading-relaxed text-muted">
        {review.length === 0
          ? "You answered all 24 questions correctly. You can go straight to your first physics lesson."
          : "Start with the material you missed. Allow 30 to 45 minutes per lesson."}{" "}
        Your diagnostic results are separate from your lesson scores.
      </p>
      {review.length > 0 ? (
        <ol className="mt-6 flex flex-col gap-3">
          {review.map((r) => (
            <li key={r.moduleId}>
              <Link
                to="/learn/$trackId/$lessonId"
                params={{ trackId: "math", lessonId: r.moduleId }}
                className="block rounded-lg border border-line bg-surface px-4 py-4 hover:border-accent sm:px-5"
              >
                <span className="font-medium text-accent">{r.title} →</span>
                <span className="mt-1 block text-sm leading-relaxed text-muted">{r.reason}</span>
              </Link>
            </li>
          ))}
        </ol>
      ) : (
        <Link
          to="/learn/$trackId/$lessonId"
          params={{ trackId: "physics", lessonId: "measure" }}
          className="mt-6 inline-flex min-h-11 items-center rounded-lg bg-accent px-4 text-sm font-medium text-accent-ink"
        >
          Start Physics 101 →
        </Link>
      )}

      <h2 className="mt-10 font-serif text-sm text-accent">By topic</h2>
      <ul className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
        {DIAGNOSTIC_TOPICS.map((t) => (
          <li key={t} className="rounded-lg border border-line bg-surface px-4 py-3">
            <p className="text-sm text-muted">{TOPIC_LABELS[t]}</p>
            <p className="mt-1 font-serif text-2xl tabular-nums text-ink">{correct[t]} / 4</p>
          </li>
        ))}
      </ul>

      <div className="mt-8 flex flex-wrap gap-3">
        <Button
          variant="ghost"
          onClick={() => {
            setIndex(0);
            setPicked(null);
            setAttempt(attempt + 1);
            setCorrect(initialScores());
            setStage("quiz");
          }}
        >
          Retake the diagnostic
        </Button>
        <Link
          to="/learn/$trackId"
          params={{ trackId: "math" }}
          className="inline-flex min-h-11 items-center text-sm text-muted"
        >
          Back to the Math Runway
        </Link>
      </div>
    </div>
  );
}
