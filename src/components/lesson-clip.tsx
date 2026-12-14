import { useId, useState } from "react";
import type { Clip } from "@/course/types";

const idOk = /^[A-Za-z0-9_-]{11}$/;

export function LessonClip({ clip }: { clip: Clip }) {
  return <ClipPlayer key={clip.src ?? clip.youtubeId} clip={clip} />;
}

function ClipPlayer({ clip }: { clip: Clip }) {
  const descriptionId = useId();
  const [open, setOpen] = useState(false);
  const [failed, setFailed] = useState(false);
  const youtube = clip.youtubeId && idOk.test(clip.youtubeId) ? clip.youtubeId : "";
  const params = new URLSearchParams({ rel: "0" });
  if (clip.start) params.set("start", String(clip.start));
  if (clip.end) params.set("end", String(clip.end));
  const embed = youtube
    ? `https://www.youtube-nocookie.com/embed/${youtube}?${params.toString()}`
    : "";

  return (
    <aside className="mt-10 border-t border-line pt-8">
      <h2 className="font-serif text-2xl text-ink">{clip.title}</h2>
      <p id={descriptionId} className="mt-3 max-w-prose leading-relaxed text-ink">
        {clip.watch}
      </p>
      {failed || (!clip.src && !embed) ? (
        <p role="status" className="mt-4 text-sm text-muted">
          The clip is unavailable.
        </p>
      ) : clip.src ? (
        <video
          className="mt-4 aspect-video w-full rounded-lg bg-well"
          src={clip.src}
          poster={clip.src.replace(/\.mp4$/, ".jpg")}
          muted
          playsInline
          controls
          preload="none"
          aria-label={clip.title}
          aria-describedby={descriptionId}
          onError={() => setFailed(true)}
        />
      ) : open ? (
        <div className="mt-4 aspect-video overflow-hidden rounded-lg bg-well">
          <iframe
            className="h-full w-full"
            src={embed}
            title={clip.title}
            allow="accelerometer; encrypted-media; picture-in-picture"
            allowFullScreen
            loading="lazy"
          />
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="mt-4 inline-flex min-h-11 items-center rounded-lg border border-line bg-surface px-4 text-sm font-medium text-ink"
        >
          Load clip from {clip.channel}
        </button>
      )}
      <p className="mt-3 max-w-prose text-sm leading-relaxed text-muted">{clip.leave}</p>
    </aside>
  );
}
