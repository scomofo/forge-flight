import type { StoreApi } from "zustand";
import type { ForgeStore, MissionRun } from "./store.ts";
import { missions } from "./content/catalog.ts";
import { PHASES } from "./types.ts";

export const HANGAR_KEY = "forge-flight-v1";
export const missionKey = (id: string) => `${HANGAR_KEY}:${id}`;
export type SaveStatus = "saving" | "changed" | "conflict" | "unavailable";
type Runs = ForgeStore["runs"];
type BrowserStorage = Pick<Storage, "getItem" | "setItem">;
type Exclusive = (write: () => void) => Promise<void>;

function readLegacy(storage: BrowserStorage): Runs {
  const raw = storage.getItem(HANGAR_KEY);
  if (raw === null) return {};
  const data = JSON.parse(raw);
  const runs: Runs = data?.state?.runs;
  if (!runs || typeof runs !== "object" || Array.isArray(runs) || (data.version ?? 0) !== 0) {
    throw new Error("Unrecognized Hangar save");
  }
  return runs;
}

// An independent key per mission prevents old snapshots in different browser
// processes from overwriting unrelated edits. Read the old envelope until the
// learner next saves that mission. Loading a save never rewrites the original.
function readMission(storage: BrowserStorage, id: string): MissionRun | undefined {
  const raw = storage.getItem(missionKey(id));
  const value = raw === null ? readLegacy(storage)[id] : JSON.parse(raw);
  if (value !== undefined && !validRun(id, value)) throw new Error("Invalid mission");
  return value;
}

function validRun(id: string, run: MissionRun) {
  return (
    run?.missionId === id &&
    PHASES.includes(run.phase) &&
    Array.isArray(run.parts) &&
    run.parts.length > 0 &&
    run.parts.every((part) => part?.params && Array.isArray(part.loads)) &&
    Array.isArray(run.analyses) &&
    Array.isArray(run.ledger) &&
    typeof run.reflection === "string"
  );
}

/** Each tab edits a draft based on the last version of that mission it loaded. */
export function connectHangar(
  store: StoreApi<ForgeStore>,
  normalize: (run: MissionRun) => MissionRun,
  storage: () => BrowserStorage,
  exclusive?: Exclusive,
) {
  const base = new Map<string, string>();
  const edited = new Set<string>();
  let loading = false;

  function status(id: string, value?: SaveStatus) {
    const current = store.getState().saveStatus;
    if (current[id] !== value) store.setState({ saveStatus: { ...current, [id]: value } });
  }

  // Never write back a read. An active bench stays put, including unsaved
  // text and in-flight tests. Only the learner can replace a conflicting draft.
  function refresh({ active, discard }: { active?: string; discard?: string } = {}) {
    const { runs, saveStatus } = store.getState();
    const next = { ...runs };
    const flags = { ...saveStatus };
    for (const { id } of missions) {
      const pending = flags[id];
      if (pending === "saving") continue;
      if (id !== discard && (pending === "conflict" || pending === "unavailable")) continue;
      try {
        const saved = readMission(storage(), id);
        const fingerprint = JSON.stringify(saved);
        if (id !== discard && fingerprint === base.get(id)) {
          if (pending === "changed") delete flags[id];
          continue;
        }
        if (id !== discard && active === id && runs[id]) {
          // Storage events can arrive after a concurrent writer has returned.
          // Keep both versions recoverable if this bench was also edited.
          flags[id] = edited.has(id) ? "conflict" : "changed";
          continue;
        }
        if (saved === undefined) {
          delete next[id];
          base.delete(id);
        } else {
          next[id] = normalize(saved);
          base.set(id, fingerprint);
        }
        edited.delete(id);
        delete flags[id];
      } catch {
        flags[id] = "unavailable";
      }
    }
    loading = true;
    try {
      store.setState({ runs: next, saveStatus: flags });
    } finally {
      loading = false;
    }
  }

  function commit(id: string) {
    if (store.getState().saveStatus[id] !== "saving") return;
    try {
      const target = storage();
      // Coalesce keystrokes that arrived while the lock was queued.
      const run = store.getState().runs[id];
      const before = JSON.stringify(readMission(target, id));
      const after = JSON.stringify(run);
      if (before !== after) {
        if (before !== base.get(id)) {
          status(id, "conflict");
          return;
        }
        target.setItem(missionKey(id), after);
      }
      base.set(id, after);
      status(id);
    } catch {
      // A blocked, malformed or full store must never be replaced by a blank one.
      status(id, "unavailable");
    }
  }

  // Navigation can cancel a queued Web Lock callback. Finish that write
  // synchronously, including the normal check for a newer saved version.
  function flushPending() {
    for (const id of Object.keys(store.getState().runs)) commit(id);
  }

  function save(id: string) {
    if (store.getState().saveStatus[id] === "saving") return;
    status(id, "saving");
    if (!exclusive) return commit(id);
    try {
      void exclusive(() => commit(id)).catch(() => {
        if (store.getState().saveStatus[id] === "saving") status(id, "unavailable");
      });
    } catch {
      status(id, "unavailable");
    }
  }

  refresh();
  store.subscribe(({ runs }, previous) => {
    if (loading || runs === previous.runs) return;
    for (const id of Object.keys(runs)) {
      if (runs[id] === previous.runs[id]) continue;
      if (previous.runs[id]) edited.add(id);
      save(id);
    }
  });
  return { refresh, save, flushPending };
}
