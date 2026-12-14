import { useEffect, useId, useRef, useState } from "react";
import { animationAssets, type AnimationId } from "@/course/animation-assets";
import { lessonKey, type Lesson } from "@/course/types";

// Match the authored idea index, since the reading order varies by lesson.
const ideaFor: Record<AnimationId, 0 | 1 | 2> = {
  "01-equality-balance": 0,
  "02-rearrange-stress": 2,
  "03-unit-cancellation": 0,
  "04-powered-units": 1,
  "05-size-area-volume": 1,
  "06-slope-intercept": 0,
  "07-vector-components": 2,
  "08-radians": 1,
  "09-static-friction": 1,
  "10-stress-area": 0,
  "11-beam-depth": 2,
  "12-energy-conversion": 2,
};

export function LessonAnimations({ lesson, idea }: { lesson: Lesson; idea: 0 | 1 | 2 }) {
  const key = lessonKey(lesson.track, lesson.id);
  return Object.values(animationAssets)
    .filter((asset) => asset.lesson === key && ideaFor[asset.id] === idea)
    .map(({ id }) => <LessonAnimation key={id} id={id} />);
}

/**
 * Opt-in, local-only teaching media. It never starts simply because it scrolled
 * into view. Native video controls provide pause, seeking and full-screen.
 * This is the integrated component; the manifest lives in
 * src/course/animation-assets.ts. All media paths are under public/learn-media.
 */
export function LessonAnimation({ id }: { id: AnimationId }) {
  return <AnimationMedia key={id} id={id} />;
}

function AnimationMedia({ id }: { id: AnimationId }) {
  const asset = animationAssets[id];
  const descriptionId = useId();
  const video = useRef<HTMLVideoElement>(null);
  const [motion, setMotion] = useState(false);
  const [error, setError] = useState(false);
  const [posterError, setPosterError] = useState(false);

  useEffect(() => {
    const player = video.current;
    if (!motion || !player) return;
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const stopOnPreferenceChange = () => {
      if (preference.matches) setMotion(false);
    };
    const pauseWhenHidden = () => {
      if (document.hidden) player.pause();
    };
    preference.addEventListener("change", stopOnPreferenceChange);
    document.addEventListener("visibilitychange", pauseWhenHidden);
    return () => {
      preference.removeEventListener("change", stopOnPreferenceChange);
      document.removeEventListener("visibilitychange", pauseWhenHidden);
    };
  }, [motion]);

  return (
    <figure className="my-6 overflow-hidden rounded-xl border border-line bg-surface">
      {motion ? (
        // Leave room below the frame for native controls. Otherwise pausing
        // covers the equation or teaching note at the bottom of each slide.
        <div className="relative mb-16 aspect-video">
          <video
            ref={video}
            src={asset.mp4}
            poster={posterError ? undefined : asset.poster}
            width={asset.width}
            height={asset.height}
            className="absolute inset-x-0 top-0 h-[calc(100%+4rem)] w-full object-contain object-top fullscreen:object-center"
            controls
            muted
            playsInline
            autoPlay
            preload="metadata"
            aria-label={asset.title}
            aria-describedby={descriptionId}
            onError={() => {
              setMotion(false);
              setError(true);
            }}
          />
        </div>
      ) : posterError ? (
        <p role="status" className="px-4 pt-4 text-sm text-muted">
          The still image didn’t load. {asset.alt}
        </p>
      ) : (
        <img
          src={asset.poster}
          width={asset.width}
          height={asset.height}
          className="block h-auto w-full"
          loading="lazy"
          alt={asset.alt}
          ref={(image) => {
            // An image fetched from server-rendered HTML can fail before hydration.
            if (image?.complete && !image.naturalWidth) setPosterError(true);
          }}
          onError={() => setPosterError(true)}
        />
      )}
      <figcaption className="px-4 pb-4 pt-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm font-medium text-ink">
            {asset.title} · {asset.duration}s
          </p>
          <div className="flex flex-wrap items-center gap-4 text-sm font-medium text-accent">
            <button
              type="button"
              className="min-h-11 rounded-lg border border-line px-4 py-2"
              onClick={() => {
                setError(false);
                setMotion((current) => !current);
              }}
            >
              {motion ? "Show still image" : "Play animation"}
            </button>
            {!motion && !posterError ? (
              <a
                className="inline-flex min-h-11 items-center underline underline-offset-4"
                href={asset.poster}
                target="_blank"
                rel="noopener"
              >
                Full-size image<span className="sr-only"> (opens in a new tab)</span>
              </a>
            ) : null}
          </div>
        </div>
        {error ? (
          <p role="status" className="mt-2 text-sm text-muted">
            The video didn’t load. You can try again or read the steps below.
          </p>
        ) : null}
        <p id={descriptionId} className="mt-3 text-sm leading-relaxed text-muted">
          {asset.takeaway}
        </p>
        <details className="mt-3 text-sm leading-relaxed text-muted">
          <summary className="min-h-11 cursor-pointer py-2 text-ink">
            What happens, step by step
          </summary>
          <p>{asset.alt}</p>
          <p className="mt-2">{asset.notes}</p>
        </details>
      </figcaption>
    </figure>
  );
}
