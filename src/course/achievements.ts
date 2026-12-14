import { create } from "zustand";
import { persist } from "zustand/middleware";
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

export const useAchievements = create<AchievementState>()(
  persist(
    (set, get) => ({
      unlockedBadges: [],
      newlyUnlocked: null,
      unlockBadge: (badgeId: string) => {
        const { unlockedBadges } = get();
        if (!unlockedBadges.includes(badgeId)) {
          set({
            unlockedBadges: [...unlockedBadges, badgeId],
            newlyUnlocked: badgeId,
          });
          playBadgeUnlock();
        }
      },
      clearNewlyUnlocked: () => set({ newlyUnlocked: null }),
    }),
    {
      name: "forge-achievements",
    },
  ),
);
