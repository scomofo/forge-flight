import { create } from "zustand";
import { playBadgeUnlock } from "../lib/audio.ts";

export interface Badge {
  id: string;
  title: string;
  description: string;
  category: "Flight & Aerodynamics" | "Structures & Materials" | "Manufacturing & DFM" | "Curriculum Mastery";
  iconName: string;
}

export const BADGES: Badge[] = [
  {
    id: "first_flight",
    title: "First test",
    description: "Run your first virtual mission test.",
    category: "Flight & Aerodynamics",
    iconName: "PlaneTakeoff",
  },
  {
    id: "aero_stability",
    title: "In balance",
    description: "Pass the glider checks with a static margin of 10–20% of the wing chord.",
    category: "Flight & Aerodynamics",
    iconName: "Wind",
  },
  {
    id: "featherspar",
    title: "Lightweight design",
    description: "Pass the design checks with a mass under 38 g.",
    category: "Structures & Materials",
    iconName: "Feather",
  },
  {
    id: "dfm_pro",
    title: "Ready for the shop",
    description: "Score 100 on the design for manufacture checks.",
    category: "Manufacturing & DFM",
    iconName: "Cpu",
  },
  {
    id: "materials_master",
    title: "Materials 101",
    description: "Complete every lesson in Materials 101.",
    category: "Structures & Materials",
    iconName: "Layers",
  },
  {
    id: "capstone_pass",
    title: "Capstone",
    description: "Complete the written design package and its self-assessment.",
    category: "Curriculum Mastery",
    iconName: "Award",
  },
  {
    id: "full_seal",
    title: "Three iterations",
    description: "Seal three different designs in one mission.",
    category: "Curriculum Mastery",
    iconName: "Trophy",
  },
];

interface AchievementState {
  unlockedBadges: string[];
  newlyUnlocked: string | null;
  unlockBadge: (badgeId: string) => void;
  clearNewlyUnlocked: () => void;
}

const BADGE_KEY = "forge-achievements";

function savedBadges(): string[] | null {
  try {
    const raw = localStorage.getItem(BADGE_KEY);
    if (!raw) return [];
    const saved = JSON.parse(raw);
    const ids = saved?.state?.unlockedBadges;
    return (saved.version ?? 0) === 0 && Array.isArray(ids) ? ids : null;
  } catch {
    return null;
  }
}

export const useAchievements = create<AchievementState>((set, get) => ({
  unlockedBadges: savedBadges() ?? [],
  newlyUnlocked: null,
  unlockBadge: (badgeId) => {
    if (get().unlockedBadges.includes(badgeId)) return;
    set({ unlockedBadges: [...get().unlockedBadges, badgeId], newlyUnlocked: badgeId });
    playBadgeUnlock();

    function commit() {
      const saved = savedBadges();
      if (!saved) return;
      const unlockedBadges = [...new Set([...saved, ...get().unlockedBadges])];
      set({ unlockedBadges });
      if (unlockedBadges.length === saved.length) return;
      try {
        localStorage.setItem(BADGE_KEY, JSON.stringify({ state: { unlockedBadges }, version: 0 }));
      } catch {
        // Keep badges in memory. A full store must not interrupt the mission.
      }
    }
    if (typeof window !== "undefined" && window.navigator?.locks) {
      void window.navigator.locks.request(BADGE_KEY, commit).catch(() => {});
    } else commit();
  },
  // Dismissing a notification is local to the tab, never a progress write.
  clearNewlyUnlocked: () => set({ newlyUnlocked: null }),
}));
