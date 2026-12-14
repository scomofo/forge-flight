import { useEffect } from "react";
import { create } from "zustand";
import { capstoneGate } from "./capstone.ts";
import { loadPackage, PACKAGE_STORE } from "./capstone-package.ts";

type ProgressState = {
  completed: Record<string, number>;
  lastKey: string | null;
  /** Last diagnostic placement: topic -> correct count. Persisted separately from lesson completion. */
  placement: Record<string, number> | null;
  /** Derived from the current written package and its self-scores, never a persisted authority. */
  capstonePass: boolean;
  /** Learner-marked bench work, not an independent assessment. */
  practical: Record<string, boolean>;
  hydrated: boolean;
  hydrate: () => void;
  mark: (key: string, correct: number) => void | Promise<void>;
  visit: (key: string) => void;
  savePlacement: (scores: Record<string, number>) => void;
  setCapstonePass: (pass: boolean) => void;
  markPractical: (key: string) => void;
  reset: () => void;
};

function savedPackagePass() {
  return capstoneGate(loadPackage().scores).pass;
}

const TRACKING_KEY = "axiom-progress";
type Tracking = Pick<ProgressState, "completed" | "practical" | "lastKey" | "placement">;
const emptyTracking = (): Tracking => ({ completed: {}, practical: {}, lastKey: null, placement: null });

/** Only these fields are authoritative. In particular, don't import a legacy capstonePass. */
function trackingFields(state: Partial<Tracking>): Tracking {
  return {
    completed: state.completed ?? {},
    practical: state.practical ?? {},
    lastKey: state.lastKey ?? null,
    placement: state.placement ?? null,
  };
}

export const useProgress = create<ProgressState>((set, get) => {
  let memoryOnly = false;

  // Apply each action to the latest saved progress, including another tab's reset.
  // A Web Lock serializes simultaneous changes in separate browser tabs.
  function update(change?: (current: Tracking) => Tracking, refreshPackage = false) {
    function commit() {
      let current = trackingFields(get());
      let stored: string | null = null;
      if (!memoryOnly) {
        try {
          stored = localStorage.getItem(TRACKING_KEY);
          current = stored ? trackingFields(JSON.parse(stored).state ?? {}) : emptyTracking();
        } catch {
          // When storage is blocked or its contents are invalid, retain this tab's progress.
        }
      }
      const next = change ? change(current) : current;
      const serialized = JSON.stringify({ state: next, version: 0 });
      // A read may clean up legacy fields, but identical content never triggers another tab.
      if (!memoryOnly && (change || stored) && serialized !== stored) {
        try {
          localStorage.setItem(TRACKING_KEY, serialized);
        } catch {
          memoryOnly = true;
        }
      }
      set({ ...next, hydrated: true, ...(refreshPackage ? { capstonePass: savedPackagePass() } : {}) });
    }

    if (typeof document !== "undefined" && typeof navigator !== "undefined" && navigator.locks) {
      return navigator.locks.request(TRACKING_KEY, commit).catch(() => commit());
    } else {
      commit();
    }
  }

  return {
    ...emptyTracking(),
    hydrated: false,
    capstonePass: false,
    hydrate: () => update(undefined, true),
    mark: (key, correct) => update((s) => ({
      ...s, completed: { ...s.completed, [key]: Math.max(correct, s.completed[key] ?? 0) },
    })),
    visit: (lastKey) => update((s) => ({ ...s, lastKey })),
    savePlacement: (scores) => update((s) => ({ ...s, placement: { ...scores } })),
    setCapstonePass: (capstonePass) => set({ capstonePass }),
    markPractical: (key) => update((s) => ({ ...s, practical: { ...s.practical, [key]: true } })),
    reset: () => update(emptyTracking, true),
  };
});

export function ProgressHydrator() {
  useEffect(() => {
    const hydrate = useProgress.getState().hydrate;
    hydrate();
    const sync = (event: StorageEvent) => {
      if (event.key === TRACKING_KEY || event.key === PACKAGE_STORE || event.key === null) hydrate();
    };
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);
  return null;
}
