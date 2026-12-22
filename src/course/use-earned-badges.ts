import { BADGES, useAchievements } from "./achievements";
import { lessonsFor } from "./catalog";
import { useProgress } from "./progress";
import { lessonComplete, lessonKey } from "./types";
import { useForge } from "@/forge/store";

export function useEarnedBadges() {
  const missionBadges = useAchievements((s) => s.unlockedBadges);
  const hydrated = useProgress((s) => s.hydrated);
  const completed = useProgress((s) => s.completed);
  const capstonePass = useProgress((s) => s.capstonePass);
  const threeDesigns = useForge((s) => Object.values(s.runs).some((run) => run.sealedCount >= 3));
  // Course badges follow the saved work, including revisions to the package.
  return hydrated
    ? BADGES.filter(({ id }) => {
        if (id === "full_seal") return threeDesigns;
        if (id === "capstone_pass") return capstonePass;
        if (id === "materials_master") {
          return lessonsFor("materials").every((l) =>
            lessonComplete(l, completed[lessonKey(l.track, l.id)], capstonePass),
          );
        }
        return missionBadges.includes(id);
      }).map(({ id }) => id)
    : [];
}
