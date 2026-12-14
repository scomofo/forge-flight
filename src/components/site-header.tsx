import { Link } from "@tanstack/react-router";
import { Award, Origami, Volume2, VolumeX } from "lucide-react";
import { lessons } from "@/course/catalog";
import { useProgress } from "@/course/progress";
import { lessonComplete, lessonKey } from "@/course/types";
import { useAudioStore, playClick } from "@/lib/audio";
import { useEarnedBadges } from "@/course/use-earned-badges";

export function SiteHeader() {
  const completed = useProgress((s) => s.completed);
  const capstonePass = useProgress((s) => s.capstonePass);
  const done = lessons.filter((l) => lessonComplete(l, completed[lessonKey(l.track, l.id)], capstonePass)).length;
  const audioEnabled = useAudioStore((s) => s.enabled);
  const toggleSound = useAudioStore((s) => s.toggleSound);
  const unlockedBadges = useEarnedBadges();
  const linkStyle = "flex min-h-11 items-center border-b-2 border-transparent px-1 text-dust hover:text-bone aria-[current=page]:border-brass aria-[current=page]:text-bone";

  return (
    <header className="border-b border-line-forge bg-panel text-bone">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-x-3 px-4 sm:px-8">
        <Link to="/" className="flex min-h-14 items-center gap-2 font-forge text-sm font-semibold sm:text-lg">
          <Origami className="size-5 text-brass" aria-hidden />
          Forge &amp; Flight
        </Link>
        <nav aria-label="Main" className="flex items-center gap-2 text-sm font-medium sm:mr-auto sm:gap-5 sm:pl-6">
          <Link to="/" activeOptions={{ exact: true }} className={linkStyle}>Hangar</Link>
          <Link to="/learn" className={linkStyle}>Courses</Link>
        </nav>
        <div className="flex items-center gap-4">
          <span className="hidden text-xs tabular-nums text-dust md:block">
            {done ? `${done} of ${lessons.length} lessons complete` : `${lessons.length} lessons`}
          </span>
          <span className="hidden items-center gap-1.5 text-sm text-brass sm:flex">
            <Award className="size-4" aria-hidden />
            {unlockedBadges.length}<span className="sr-only"> badges earned</span>
          </span>
          <button
            type="button"
            onClick={() => {
              toggleSound();
              playClick();
            }}
            className="flex size-11 items-center justify-center rounded-lg text-bone hover:bg-panel-2"
            aria-label={audioEnabled ? "Mute audio" : "Unmute audio"}
            title={audioEnabled ? "Mute audio" : "Unmute audio"}
          >
            {audioEnabled ? <Volume2 className="size-4" /> : <VolumeX className="size-4" />}
          </button>
        </div>
      </div>
    </header>
  );
}
