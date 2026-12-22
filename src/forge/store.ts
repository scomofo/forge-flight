import { create, type StateCreator } from "zustand";
import { connectHangar, HANGAR_KEY, type SaveStatus } from "./persistence.ts";
import { materials, processes, missionById, type Mission } from "@/forge/content/catalog";
import { gradeReflection, sealEntry, type LedgerEntry, type RubricScore } from "@/forge/ledger";
import type { DesignInput, PartInput, VehicleInput } from "@/forge/sim/evaluate";
import { analysisInputHash, evaluate, MODEL_REVISION } from "@/forge/sim/evaluate";
import { canonicalize } from "@/forge/sim/hash";
import { requiredChecksPass } from "@/forge/sim/result-messages";
import { PHASES, type Phase, type AnalysisKind } from "@/forge/types";

export type MissionRun = {
  missionId: string;
  modelRevision?: string;
  iteration: number;
  phase: Phase;
  everSealed: boolean;
  sealed: boolean;
  maxReached: number;
  parts: PartInput[];
  vehicle: VehicleInput | null;
  quantity: number;
  fidelity: "L0" | "L1";
  dfmOverride: boolean;
  analyses: string[];
  testDone: boolean;
  testInputHash?: string;
  reflection: string;
  ledger: LedgerEntry[];
  rubric: RubricScore[] | null;
  bestRubric: number;
  sealedCount: number;
};

export type ForgeStore = {
  runs: Record<string, MissionRun>;
  saveStatus: Record<string, SaveStatus | undefined>;
  seen: string[];
  lastNudge: number;
  ensure: (id: string) => void;
  patch: (id: string, partial: Partial<MissionRun>) => void;
  setParam: (id: string, partId: string, key: string, value: number) => void;
  setPart: (id: string, partId: string, partial: Partial<PartInput>) => void;
  setVehicle: (id: string, partial: Partial<VehicleInput>) => void;
  go: (id: string, phase: Phase) => void;
  advance: (id: string) => void;
  recordAnalysis: (id: string, kind: AnalysisKind, inputHash: string) => boolean;
  recordTest: (id: string, kind: AnalysisKind, inputHash: string) => boolean;
  submit: (id: string) => void;
  see: (conceptId: string) => void;
  nudge: () => boolean;
};

function blank(mission: Mission): MissionRun {
  return {
    missionId: mission.id,
    modelRevision: MODEL_REVISION,
    iteration: 1,
    phase: "brief",
    everSealed: false,
    sealed: false,
    maxReached: 0,
    parts: mission.parts.map((part) => ({
      id: part.id,
      name: part.name,
      kind: part.kind,
      params: { ...part.params },
      materialId: part.materialId,
      processId: part.processId,
      loads: part.loads.map((load) => ({ ...load })),
      ...(part.liftFed === undefined ? {} : { liftFed: part.liftFed }),
    })),
    vehicle: mission.vehicle ? { ...mission.vehicle } : null,
    quantity: mission.constraints.quantity ?? 1,
    fidelity: "L0",
    dfmOverride: false,
    analyses: [],
    testDone: false,
    reflection: "",
    ledger: [],
    rubric: null,
    bestRubric: 0,
    sealedCount: 0,
  };
}

export function canEnter(run: MissionRun, phase: Phase): boolean {
  if (run.everSealed) return true;
  return PHASES.indexOf(phase) <= run.maxReached;
}

export function toDesign(run: MissionRun, mission: Mission): DesignInput {
  return {
    parts: run.parts,
    vehicle: run.vehicle,
    environment: mission.environment,
    quantity: run.quantity,
    limits: mission.constraints,
    fidelity: run.fidelity,
    seed: 1,
    excitation_hz: run.fidelity === "L1" ? 180 : 0,
  };
}

export function rubricPercent(scores: RubricScore[]): number {
  if (!scores.length) return 0;
  return (scores.reduce((sum, score) => sum + score.score, 0) / (scores.length * 2)) * 100;
}

export function unlocked(runs: Record<string, MissionRun>, mission: Mission): boolean {
  if (mission.locked) return false;
  return mission.unlockAfter.every((id) => {
    const run = runs[id];
    return !!run && run.sealedCount >= 3 && run.bestRubric >= 70;
  });
}

function snapshot(run: MissionRun) {
  return {
    iteration: run.iteration,
    parts: run.parts,
    vehicle: run.vehicle,
    quantity: run.quantity,
    fidelity: run.fidelity,
  };
}

// A new iteration number or solver fidelity does not change the design.
function designKey({
  parts,
  vehicle,
  quantity,
}: Pick<MissionRun, "parts" | "vehicle" | "quantity">) {
  return canonicalize({ parts, vehicle, quantity });
}

function distinctSeals(run: MissionRun) {
  const seals = new Map<string, LedgerEntry & { snapshot: ReturnType<typeof snapshot> }>();
  for (const entry of run.ledger) {
    if (entry.action !== "Reflection sealed") continue;
    const saved = entry.snapshot as ReturnType<typeof snapshot> | null;
    if (!saved || !Array.isArray(saved.parts) || !saved.parts.length) continue;
    const key = designKey(saved);
    if (!seals.has(key)) seals.set(key, { ...entry, snapshot: saved });
  }
  return seals;
}

export function virtualTestKind(mission: Mission): AnalysisKind {
  return mission.artifactType === "glider" ? "aero_polar" : "static_stress";
}

export function sealBlocker(run: MissionRun, mission: Mission, passDfm: boolean): string | null {
  if (run.sealed) return "This design is already sealed.";
  if (run.phase !== "review") return "Open Review to seal this design.";
  if (distinctSeals(run).has(designKey(run))) {
    return "You already sealed this design. Change a dimension, material, process, flight setting or quantity.";
  }
  const missing = mission.requiredAnalyses.filter(
    (kind) => kind !== "dfm" && kind !== "cost" && !run.analyses.includes(kind),
  );
  if (run.modelRevision !== MODEL_REVISION || missing.length) {
    return "Run the required checks in Simulate for this design.";
  }
  if (!passDfm && !run.dfmOverride) return "Resolve the shop rules or record an override in Make.";
  if (!run.analyses.includes("cost")) return "Check the cost in Make for this design.";
  if (
    !run.testDone ||
    !run.testInputHash ||
    !currentResult(run, virtualTestKind(mission), run.testInputHash)
  ) {
    return "Open Test and run the virtual test for this design.";
  }
  if (run.reflection.trim().length < 30) return "Write at least 30 characters in your reflection.";
  return null;
}

/** A changed design cannot inherit an earlier analysis or virtual test. */
function invalidateEvidence(run: MissionRun): MissionRun {
  return {
    ...run,
    modelRevision: MODEL_REVISION,
    analyses: [],
    testDone: false,
    testInputHash: undefined,
    dfmOverride: false,
    rubric: null,
    sealed: false,
    reflection: run.sealed ? "" : run.reflection,
    iteration: run.sealed ? run.iteration + 1 : run.iteration,
  };
}
function currentResult(run: MissionRun, kind: AnalysisKind, inputHash: string): boolean {
  const mission = missionById(run.missionId);
  return (
    !!mission && inputHash === analysisInputHash(kind, toDesign(run, mission), materials, processes)
  );
}

/** Preserve the full ledger but count only the first seal for each design. */
export function normalizeRun(run: MissionRun): MissionRun {
  const mission = missionById(run.missionId);
  if (!mission) return run;
  const seals = distinctSeals(run);
  let bestRubric = seals.size ? run.bestRubric : 0;
  if (run.sealedCount > seals.size) {
    // Legacy seals saved the note and design, but not the individual score.
    bestRubric = 0;
    for (const entry of seals.values()) {
      const input = toDesign({ ...run, ...entry.snapshot }, mission);
      const met = requiredChecksPass(evaluate(input, materials, processes));
      const score = gradeReflection(entry.note ?? "", entry.iteration, met);
      bestRubric = Math.max(bestRubric, rubricPercent(score));
    }
  }
  const saved = { ...run, sealedCount: seals.size, everSealed: seals.size > 0, bestRubric };
  // A mismatched test hash also invalidates the checks that used those inputs.
  if (
    run.modelRevision !== MODEL_REVISION ||
    (run.testInputHash && !currentResult(run, virtualTestKind(mission), run.testInputHash))
  ) {
    return invalidateEvidence(saved);
  }
  // Older builds persisted only a boolean, with no way to verify the test kind or inputs.
  return run.testDone && !run.testInputHash ? { ...saved, testDone: false } : saved;
}

export const createForgeState: StateCreator<ForgeStore> = (set, get) => ({
  runs: {},
  saveStatus: {},
  seen: [],
  lastNudge: 0,
  ensure: (id) => {
    const saved = get().runs[id];
    if (saved) {
      if (saved.modelRevision !== MODEL_REVISION)
        set({ runs: { ...get().runs, [id]: normalizeRun(saved) } });
      return;
    }
    const mission = missionById(id);
    if (!mission || mission.locked) return;
    set({ runs: { ...get().runs, [id]: blank(mission) } });
  },
  patch: (id, partial) => {
    const run = get().runs[id];
    if (!run) return;
    const changes = (Object.keys(partial) as (keyof MissionRun)[]).filter(
      (key) => canonicalize(partial[key]) !== canonicalize(run[key]),
    );
    if (!changes.length) return;
    const changed = changes.some((key) =>
      ["parts", "vehicle", "quantity", "fidelity"].includes(key),
    );
    const next = { ...run, ...partial };
    set({ runs: { ...get().runs, [id]: changed ? invalidateEvidence(next) : next } });
  },
  setParam: (id, partId, key, value) => {
    const run = get().runs[id];
    const part = run?.parts.find((p) => p.id === partId);
    if (!part || part.params[key] === value) return;
    get().setPart(id, partId, { params: { ...part.params, [key]: value } });
  },
  setPart: (id, partId, partial) => {
    const run = get().runs[id];
    if (!run) return;
    get().patch(id, {
      parts: run.parts.map((part) => (part.id === partId ? { ...part, ...partial } : part)),
    });
  },
  setVehicle: (id, partial) => {
    const run = get().runs[id];
    if (!run?.vehicle) return;
    get().patch(id, { vehicle: { ...run.vehicle, ...partial } });
  },
  go: (id, phase) => {
    const run = get().runs[id];
    if (!run || !canEnter(run, phase)) return;
    if (run.sealed && phase !== run.phase) {
      const parent = run.ledger.at(-1)?.hash ?? null;
      const opened = sealEntry({
        id: `${id}-${run.iteration + 1}-open`,
        iteration: run.iteration + 1,
        phase,
        parentHash: parent,
        snapshot: snapshot(run),
        action: "New iteration",
      });
      set({
        runs: {
          ...get().runs,
          [id]: {
            ...invalidateEvidence(run),
            phase,
            maxReached: PHASES.indexOf(phase),
            ledger: [...run.ledger, opened],
          },
        },
      });
      return;
    }
    set({ runs: { ...get().runs, [id]: { ...run, phase } } });
  },
  advance: (id) => {
    const run = get().runs[id];
    if (!run) return;
    const index = PHASES.indexOf(run.phase);
    const next = PHASES[index + 1];
    if (!next) return;
    const parent = run.ledger.at(-1)?.hash ?? null;
    const step = sealEntry({
      id: `${id}-${run.iteration}-${run.phase}`,
      iteration: run.iteration,
      phase: run.phase,
      parentHash: parent,
      snapshot: snapshot(run),
      action: `Left ${run.phase}`,
    });
    set({
      runs: {
        ...get().runs,
        [id]: {
          ...run,
          phase: next,
          maxReached: Math.max(run.maxReached, index + 1),
          ledger: [...run.ledger, step],
        },
      },
    });
  },
  recordAnalysis: (id, kind, inputHash) => {
    const run = get().runs[id];
    if (!run || !currentResult(run, kind, inputHash)) return false;
    if (!run.analyses.includes(kind))
      set({ runs: { ...get().runs, [id]: { ...run, analyses: [...run.analyses, kind] } } });
    return true;
  },
  recordTest: (id, kind, inputHash) => {
    const run = get().runs[id];
    const mission = missionById(id);
    if (
      !run ||
      !mission ||
      kind !== virtualTestKind(mission) ||
      !currentResult(run, kind, inputHash)
    )
      return false;
    set({ runs: { ...get().runs, [id]: { ...run, testDone: true, testInputHash: inputHash } } });
    return true;
  },
  submit: (id) => {
    const run = get().runs[id];
    const mission = missionById(id);
    const status = get().saveStatus[id];
    if (!run || !mission || status === "changed" || status === "conflict") return;
    const result = evaluate(toDesign(run, mission), materials, processes);
    if (sealBlocker(run, mission, result.passDfm)) return;
    const rubric = gradeReflection(run.reflection, run.iteration, requiredChecksPass(result));
    const pct = rubricPercent(rubric);
    const parent = run.ledger.at(-1)?.hash ?? null;
    const sealed = sealEntry({
      id: `${id}-${run.iteration}-seal`,
      iteration: run.iteration,
      phase: "review",
      parentHash: parent,
      snapshot: snapshot(run),
      action: "Reflection sealed",
      note: run.reflection.trim(),
    });
    set({
      runs: {
        ...get().runs,
        [id]: {
          ...run,
          sealed: true,
          everSealed: true,
          rubric,
          bestRubric: Math.max(run.bestRubric, pct),
          sealedCount: run.sealedCount + 1,
          ledger: [...run.ledger, sealed],
        },
      },
    });
  },
  see: (conceptId) => {
    if (get().seen.includes(conceptId)) return;
    set({ seen: [...get().seen, conceptId] });
  },
  nudge: () => {
    const now = Date.now();
    if (now - get().lastNudge < 90_000) return false;
    set({ lastNudge: now });
    return true;
  },
});

export const useForge = create<ForgeStore>()(createForgeState);

export const hangarSaves =
  typeof window === "undefined"
    ? null
    : connectHangar(
        useForge,
        normalizeRun,
        () => window.localStorage,
        window.navigator?.locks
          ? (write) => window.navigator.locks.request(HANGAR_KEY, write)
          : undefined,
      );
